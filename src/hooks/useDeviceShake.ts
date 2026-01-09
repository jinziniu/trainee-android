import { useEffect, useRef } from 'react';
import { DeviceShake } from 'deviceshake';

export function useDeviceShake(
  isAuthenticated: boolean,
  onShake: () => void,
  options?: { debug?: boolean; cooldownMs?: number }
) {
  const lastFireRef = useRef(0);

  useEffect(() => {
    let isMounted = true;

    const debug = options?.debug ?? true;        // 默认开 debug，测试阶段更舒服
    const cooldownMs = options?.cooldownMs ?? 1200; // 默认 1.2s 防抖

    const log = (...args: any[]) => {
      if (debug) console.log('[DeviceShake]', ...args);
    };

    const setup = async () => {
      try {
        log('setup start, isAuthenticated=', isAuthenticated);

        // 【修复点4】在插件调用前后添加详细日志，确保能看到调用流程
        // 【验证点3】确认 enableListening 被调用
        console.log('[DeviceShake] ✅ enableListening() is called');
        log('before DeviceShake.enableListening()');
        await DeviceShake.enableListening();
        console.log('[DeviceShake] ✅ enableListening() completed successfully');
        log('after DeviceShake.enableListening() - success');

        log('before DeviceShake.addListener()');
        await DeviceShake.addListener('shake', (event) => {
          if (!isMounted) return;

          // 【验证点1】清晰的日志确认事件被接收
          console.log('========================================');
          console.log('SHAKE EVENT RECEIVED');
          console.log('Event data:', event);
          console.log('========================================');
          log('shake event received', event);

          if (!isAuthenticated) {
            log('blocked: not authenticated');
            return;
          }

          const now = Date.now();
          if (now - lastFireRef.current < cooldownMs) {
            log('ignored: cooldown', now - lastFireRef.current, 'ms');
            return;
          }
          lastFireRef.current = now;

          // 【验证点2】可见的副作用：显示 alert
          console.log('SHAKE EVENT RECEIVED - Triggering onShake callback');
          alert('Shake detected!');
          
          log('firing onShake()');
          onShake();
        });

        // 【验证点4】确认 addListener 已注册
        console.log('[DeviceShake] ✅ addListener("shake") is registered');
        log('after DeviceShake.addListener() - success');
        log('listener added');
      } catch (e) {
        // 【修复点5】增强错误处理，确保错误不会被吞掉，并输出详细信息
        console.error('[DeviceShake] setup failed:', e);
        console.error('[DeviceShake] error details:', {
          message: e instanceof Error ? e.message : String(e),
          stack: e instanceof Error ? e.stack : undefined,
          name: e instanceof Error ? e.name : undefined
        });
      }
    };

    setup();

    return () => {
      isMounted = false;
      log('cleanup: remove listeners & stop listening');
      try {
        // 【修复点4】在清理操作前后也添加日志
        log('before DeviceShake.removeAllListeners()');
        DeviceShake.removeAllListeners();
        log('after DeviceShake.removeAllListeners() - success');

        log('before DeviceShake.stopListening()');
        DeviceShake.stopListening();
        log('after DeviceShake.stopListening() - success');
      } catch (e) {
        // 【修复点5】增强错误处理
        console.error('[DeviceShake] cleanup failed:', e);
        console.error('[DeviceShake] cleanup error details:', {
          message: e instanceof Error ? e.message : String(e),
          stack: e instanceof Error ? e.stack : undefined
        });
      }
    };
  }, [isAuthenticated, onShake, options?.debug, options?.cooldownMs]);
}
