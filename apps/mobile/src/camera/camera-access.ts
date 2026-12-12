export type CameraAccess = 'granted' | 'requestable' | 'blocked';

type PermissionLike = { granted: boolean; canAskAgain: boolean };

/** blocked: reddedilmiş ve tekrar sorulamıyor; kullanıcı ayarlara yönlendirilir. */
export function getCameraAccess(permission: PermissionLike): CameraAccess {
  if (permission.granted) return 'granted';
  return permission.canAskAgain ? 'requestable' : 'blocked';
}
