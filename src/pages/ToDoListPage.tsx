// src/pages/TodoOverview.tsx
import { useState, useEffect, useRef } from "react";
import {
  Flex,
  Box,
  Text,
  VStack,
  Input,
  Button,
  HStack,
  IconButton,
} from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import { FiEdit2, FiTrash2, FiCheck, FiX } from "react-icons/fi";

import {
  UsersSkeleton,
  TodoListsSkeleton,
  ItemsSkeleton,
} from "../components/ui/Todos/TodoSkeletons";
import { api } from "../apis/cilent";
import {
  useTodoLists,
  useTodoItems,
  useCreateTodoItem,
  useToggleTodoItem,
  useDeleteTodoItem,
  useCreateTodoList,
  useUpdateTodoList,
  useDeleteTodoList,
  useUpdateTodoItemContent,
} from "../apis/useTodo";

export default function TodoOverview() {
  const [selectedListId, setSelectedListId] = useState<number | null>(null);
  const [newContent, setNewContent] = useState("");
  const [mobilePanel, setMobilePanel] = useState<"users" | "lists" | "items">("lists");

  // List form state
  const [newListTitle, setNewListTitle] = useState("");
  const [newListDescription, setNewListDescription] = useState("");
  const [editingListId, setEditingListId] = useState<number | null>(null);
  const [editingListData, setEditingListData] = useState({
    title: "",
    description: "",
  });

  // Item edit state
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [editingItemContent, setEditingItemContent] = useState("");

  // ---------- 1. Users：用 useQuery ----------
  const {
    data: users = [],
    isLoading: isUsersLoading,
    isError: isUsersError,
  } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await api.get("/api/users/");
      return res.data as any[];
    },
  });

  // ---------- 2. Todo Lists：用 useTodoLists（一次性拉全部） ----------
  const {
    data: allLists = [],
    isLoading: isListsLoading,
    isError: isListsError,
  } = useTodoLists();

  // 👉 前端"无限滚动"：只显示前 N 个，滚到底再 +N
  const [visibleCount, setVisibleCount] = useState(10); // 每次加载 10 个
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const visibleLists = allLists.slice(0, visibleCount);
  const hasMoreLists = visibleCount < allLists.length;

  useEffect(() => {
    if (!loadMoreRef.current) return;

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry.isIntersecting && hasMoreLists) {
        setVisibleCount((prev) => Math.min(prev + 10, allLists.length));
      }
    });

    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [hasMoreLists, allLists.length]);

  // ---------- 3. Items：依赖 selectedListId ----------
  const {
    data: items = [],
    isLoading: isItemsLoading,
    isError: isItemsError,
  } = useTodoItems(selectedListId ?? undefined);

  // ---------- 4. Mutations ----------
  const createItem = useCreateTodoItem(selectedListId ?? undefined);
  const toggleItem = useToggleTodoItem(selectedListId ?? undefined);
  const deleteItem = useDeleteTodoItem(selectedListId ?? undefined);
  const updateItemContent = useUpdateTodoItemContent(
    selectedListId ?? undefined
  );

  const createList = useCreateTodoList();
  const updateList = useUpdateTodoList();
  const deleteList = useDeleteTodoList();

  // List handlers
  const handleAddList = () => {
    if (!newListTitle.trim()) return;
    createList.mutate(
      {
        title: newListTitle.trim(),
        description: newListDescription.trim() || null,
      },
      {
        onSuccess: () => {
          setNewListTitle("");
          setNewListDescription("");
        },
      }
    );
  };

  const handleEditList = (list: any) => {
    setEditingListId(list.id);
    setEditingListData({
      title: list.title,
      description: list.description || "",
    });
  };

  const handleSaveEditList = (listId: number) => {
    if (!editingListData.title.trim()) return;
    updateList.mutate(
      {
        id: listId,
        data: {
          title: editingListData.title.trim(),
          description: editingListData.description.trim() || null,
        },
      },
      {
        onSuccess: () => {
          setEditingListId(null);
          setEditingListData({ title: "", description: "" });
        },
      }
    );
  };

  const handleCancelEditList = () => {
    setEditingListId(null);
    setEditingListData({ title: "", description: "" });
  };

  const handleDeleteList = (listId: number) => {
    if (window.confirm("Are you sure you want to delete this list?")) {
      deleteList.mutate(listId, {
        onSuccess: () => {
          if (listId === selectedListId) {
            setSelectedListId(null);
          }
        },
      });
    }
  };

  // Item handlers
  const handleEditItem = (item: any) => {
    setEditingItemId(item.id);
    setEditingItemContent(item.content);
  };

  const handleSaveEditItem = (itemId: number) => {
    if (!editingItemContent.trim()) return;
    updateItemContent.mutate(
      { id: itemId, content: editingItemContent.trim() },
      {
        onSuccess: () => {
          setEditingItemId(null);
          setEditingItemContent("");
        },
      }
    );
  };

  const handleCancelEditItem = () => {
    setEditingItemId(null);
    setEditingItemContent("");
  };

  const handleDeleteItem = (itemId: number) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      deleteItem.mutate(itemId);
    }
  };

  const isLoading = isUsersLoading || isListsLoading || isItemsLoading;

  // Handle list selection - auto switch to items panel on mobile
  const handleSelectList = (listId: number) => {
    setSelectedListId(listId);
    setMobilePanel("items");
  };

  // Users Panel Component
  const UsersPanel = () => (
    <Box w={{ base: "100%", md: "30%" }} bg="white" p="16px" rounded="md" boxShadow="sm" minW={0}>
      <Text fontSize="20px" fontWeight="600" mb="12px">
        Users
      </Text>

      {isUsersError && (
        <Text color="red.400" mb="8px">
          Failed to load users
        </Text>
      )}
      {isUsersLoading ? (
        <UsersSkeleton />
      ) : (
        <VStack align="start" gap="8px">
          {users.map((u: any) => (
            <Box key={u.id}>
              <Text fontWeight="600">{u.name || u.email}</Text>
              <Text fontSize="14px" color="gray.500">
                {u.email}
              </Text>
            </Box>
          ))}
        </VStack>
      )}
    </Box>
  );

  // Lists Panel Component
  const ListsPanel = () => (
    <Box w={{ base: "100%", md: "30%" }} bg="white" p="16px" rounded="md" boxShadow="sm" minW={0}>
      <Text fontSize="20px" fontWeight="600" mb="12px">
        Todo Lists
      </Text>

      {/* Add List Form */}
      <Box mb="12px" p="12px" bg="gray.50" rounded="md">
        <VStack gap="8px" align="stretch">
          <Input
            placeholder="Title *"
            value={newListTitle}
            onChange={(e) => setNewListTitle(e.target.value)}
            size="sm"
          />
          <Input
            placeholder="Description (optional)"
            value={newListDescription}
            onChange={(e) => setNewListDescription(e.target.value)}
            size="sm"
          />
          <Button
            size="sm"
            colorScheme="green"
            onClick={handleAddList}
            loading={createList.isPending}
          >
            Add
          </Button>
        </VStack>
      </Box>

      {isListsError && (
        <Text color="red.400" mb="8px">
          Failed to load todo lists
        </Text>
      )}

      {isListsLoading ? (
        <TodoListsSkeleton />
      ) : (
        <VStack align="start" gap="8px">
          {visibleLists.map((list: any) => (
            <Flex
              key={list.id}
              p="8px"
              rounded="md"
              bg={selectedListId === list.id ? "green.100" : "gray.100"}
              w="100%"
              justify="space-between"
              align="center"
              gap="8px"
              minH="60px"
            >
              {editingListId === list.id ? (
                <Flex flex="1" gap="8px" align="center">
                  <Input
                    value={editingListData.title}
                    onChange={(e) =>
                      setEditingListData({
                        ...editingListData,
                        title: e.target.value,
                      })
                    }
                    size="sm"
                    flex="1"
                  />
                  <Input
                    value={editingListData.description}
                    onChange={(e) =>
                      setEditingListData({
                        ...editingListData,
                        description: e.target.value,
                      })
                    }
                    placeholder="Description"
                    size="sm"
                    flex="1"
                  />
                  <IconButton
                    aria-label="Save"
                    size="sm"
                    colorScheme="green"
                    onClick={() => handleSaveEditList(list.id)}
                    loading={updateList.isPending}
                  >
                    <FiCheck />
                  </IconButton>

                  <IconButton
                    aria-label="Cancel"
                    size="sm"
                    variant="ghost"
                    onClick={handleCancelEditList}
                  >
                    <FiX />
                  </IconButton>
                </Flex>
              ) : (
                <>
                  <Box
                    flex="1"
                    cursor="pointer"
                    onClick={() => handleSelectList(list.id)}
                  >
                    <Text fontWeight="600">{list.title}</Text>
                    <Text fontSize="14px" color="gray.600">
                      Owner: {list.owner?.name || list.owner?.email}
                    </Text>
                  </Box>
                  <HStack
                    gap="4px"
                    onClick={(e) => e.stopPropagation()}
                    flexShrink={0}
                  >
                    <IconButton
                      aria-label="Edit"
                      size="md"
                      variant="ghost"
                      colorScheme="blue"
                      onClick={() => handleEditList(list)}
                    >
                      <FiEdit2 size="16px" />
                    </IconButton>

                    <IconButton
                      aria-label="Delete"
                      size="md"
                      variant="ghost"
                      colorScheme="red"
                      onClick={() => handleDeleteList(list.id)}
                    >
                      <FiTrash2 size="16px" />
                    </IconButton>
                  </HStack>
                </>
              )}
            </Flex>
          ))}
        </VStack>
      )}

      {/* 触发"加载更多"的点 */}
      <Box ref={loadMoreRef} h="1px" />

      {hasMoreLists ? (
        <Text mt="8px" fontSize="14px" color="gray.500">
          Scroll down to load more lists...
        </Text>
      ) : (
        <Text mt="8px" fontSize="14px" color="gray.400">
          No more lists.
        </Text>
      )}
    </Box>
  );

  // Items Panel Component
  const ItemsPanel = () => (
    <Box w={{ base: "100%", md: "30%" }} bg="white" p="16px" rounded="md" boxShadow="sm" minW={0}>
      <Text fontSize="20px" fontWeight="600" mb="12px">
        Items
      </Text>

      {!selectedListId && (
        <Text color="gray.500">Select a list to view items.</Text>
      )}

      {selectedListId && isItemsError && (
        <Text color="red.400" mb="8px">
          Failed to load items
        </Text>
      )}

      {/* 新增 item */}
      {selectedListId && (
        <Flex mb="12px" gap="8px">
          <Input
            placeholder="New item..."
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && newContent.trim()) {
                createItem.mutate({
                  todo_list: selectedListId,
                  content: newContent.trim(),
                });
                setNewContent("");
              }
            }}
          />
          <Button
            colorScheme="green"
            onClick={() => {
              if (!newContent.trim() || !selectedListId) return;
              createItem.mutate({
                todo_list: selectedListId,
                content: newContent.trim(),
              });
              setNewContent("");
            }}
            loading={createItem.isPending}
          >
            Add
          </Button>
        </Flex>
      )}
      {selectedListId && isItemsLoading ? (
        <ItemsSkeleton />
      ) : (
        <VStack align="start" gap="8px" w="100%">
          {items.map((item: any) => {
            const selectedList = allLists.find(
              (list: any) => list.id === selectedListId
            );

            const owner = item.owner || selectedList?.owner || null;
            const ownerDisplay = owner
              ? owner.name || owner.email || `User #${owner.id}`
              : "Unknown";

            const isEditing = editingItemId === item.id;

            return (
              <Flex
                key={item.id}
                p="8px"
                bg="gray.100"
                rounded="md"
                w="100%"
                justify="space-between"
                align="center"
                gap="8px"
                minH="50px"
              >
                <Flex align="center" gap="8px" flex="1" minW={0}>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      toggleItem.mutate({
                        id: item.id,
                        is_completed: !item.is_completed,
                      })
                    }
                    disabled={toggleItem.isPending}
                  >
                    {item.is_completed ? "✔️" : "⭕"}
                  </Button>

                  {isEditing ? (
                    <Input
                      value={editingItemContent}
                      onChange={(e) => setEditingItemContent(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleSaveEditItem(item.id);
                        } else if (e.key === "Escape") {
                          handleCancelEditItem();
                        }
                      }}
                      autoFocus
                      size="sm"
                      flex="1"
                    />
                  ) : (
                    <Text
                      fontWeight="600"
                      flex="1"
                      textDecoration={
                        item.is_completed ? "line-through" : "none"
                      }
                      color={item.is_completed ? "gray.500" : "black"}
                      minW={0}
                    >
                      {item.content}
                    </Text>
                  )}
                </Flex>

                {isEditing ? (
                  <HStack gap="4px">
                    <IconButton
                      aria-label="Save"
                      size="sm"
                      colorScheme="green"
                      onClick={() => handleSaveEditItem(item.id)}
                      loading={updateItemContent.isPending}
                    >
                      <FiCheck />
                    </IconButton>

                    <IconButton
                      aria-label="Cancel"
                      size="sm"
                      variant="ghost"
                      onClick={handleCancelEditItem}
                    >
                      <FiX />
                    </IconButton>
                  </HStack>
                ) : (
                  <HStack gap="4px" align="center" flexShrink={0}>
                    <Text
                      fontSize="12px"
                      color="gray.600"
                      minW="fit-content"
                      maxW="100px"
                      truncate
                    >
                      {ownerDisplay}
                    </Text>
                    <IconButton
                      aria-label="Edit"
                      size="md"
                      variant="ghost"
                      colorScheme="blue"
                      onClick={() => handleEditItem(item)}
                    >
                      <FiEdit2 size="16px" />
                    </IconButton>

                    <IconButton
                      aria-label="Delete"
                      size="md"
                      variant="ghost"
                      colorScheme="red"
                      onClick={() => handleDeleteItem(item.id)}
                    >
                      <FiTrash2 size="16px" />
                    </IconButton>
                  </HStack>
                )}
              </Flex>
            );
          })}
        </VStack>
      )}
    </Box>
  );

  return (
    <Flex w="100%" h="100dvh" p={{ base: "12px", md: "20px" }} gap={{ base: "12px", md: "20px" }} bg="#F7F8FA" direction="column">
      {isLoading && (
        <Text position="absolute" top="10px" left="20px" color="gray.500">
          Loading...
        </Text>
      )}

      {/* Mobile Layout: Tab-based single column */}
      <Box display={{ base: "block", md: "none" }} w="100%" flex="1" minW={0} overflowY="auto">
        <HStack gap="8px" mb="16px" w="100%">
          <Button
            flex="1"
            variant={mobilePanel === "users" ? "solid" : "outline"}
            colorScheme={mobilePanel === "users" ? "blue" : "gray"}
            onClick={() => setMobilePanel("users")}
          >
            Users
          </Button>
          <Button
            flex="1"
            variant={mobilePanel === "lists" ? "solid" : "outline"}
            colorScheme={mobilePanel === "lists" ? "blue" : "gray"}
            onClick={() => setMobilePanel("lists")}
          >
            Lists
          </Button>
          <Button
            flex="1"
            variant={mobilePanel === "items" ? "solid" : "outline"}
            colorScheme={mobilePanel === "items" ? "blue" : "gray"}
            onClick={() => setMobilePanel("items")}
            disabled={!selectedListId}
          >
            Items
          </Button>
        </HStack>

        {mobilePanel === "users" && <UsersPanel />}
        {mobilePanel === "lists" && <ListsPanel />}
        {mobilePanel === "items" && (
          <>
            {!selectedListId ? (
              <Box bg="white" p="16px" rounded="md" boxShadow="sm">
                <Text color="gray.500" textAlign="center">
                  Please select a list from the Lists tab to view items.
                </Text>
              </Box>
            ) : (
              <ItemsPanel />
            )}
          </>
        )}
      </Box>

      {/* Desktop Layout: Three columns */}
      <Flex display={{ base: "none", md: "flex" }} w="100%" gap="20px" flex="1" minW={0}>
        <UsersPanel />
        <ListsPanel />
        <ItemsPanel />
      </Flex>
    </Flex>
  );
}
