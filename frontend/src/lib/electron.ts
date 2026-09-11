// declare global {
//   interface Window {
//     electronAPI?: {
//       isElectron: boolean;
//       platform: string;
//       showAlert: (options: AlertOptions) => Promise<void>;
//       showConfirm: (options: ConfirmOptions) => Promise<boolean>;
//       showContextMenu: (menuItems: ContextMenuItem[]) => void;
//       getSystemTheme: () => Promise<"dark" | "light">;
//       onThemeChange: (
//         callback: (theme: "dark" | "light") => void
//       ) => () => void;
//       minimize: () => void;
//       maximize: () => void;
//       close: () => void;
//       isMaximized: () => Promise<boolean>;
//       showNotification: (options: NotificationOptions) => Promise<boolean>;
//       showOpenDialog: (options: OpenDialogOptions) => Promise<OpenDialogResult>;
//       showSaveDialog: (options: SaveDialogOptions) => Promise<SaveDialogResult>;
//       readFile: (filePath: string) => Promise<ReadFileResult>;
//       print: (options?: PrintOptions) => Promise<PrintResult>;
//       getPrinters: () => Promise<PrinterInfo[]>;
//       getAppVersion: () => Promise<string>;
//       checkForUpdates: () => Promise<UpdateCheckResult>;
//       downloadUpdate: () => Promise<UpdateActionResult>;
//       installUpdate: () => void;
//       onUpdateStatus: (
//         callback: (data: UpdateStatusData) => void
//       ) => () => void;
//       getNotificationsEnabled: () => Promise<boolean>;
//       setNotificationsEnabled: (enabled: boolean) => Promise<boolean>;
//       onNotificationsEnabledChanged: (
//         callback: (enabled: boolean) => void
//       ) => () => void;
//     };
//   }
// }

// interface UpdateCheckResult {
//   status: string;
//   version?: string;
//   message?: string;
// }

// interface UpdateActionResult {
//   status: string;
//   message?: string;
// }

// interface UpdateStatusData {
//   status:
//     | "checking"
//     | "available"
//     | "not-available"
//     | "downloading"
//     | "downloaded"
//     | "error";
//   version?: string;
//   percent?: number;
//   message?: string;
//   releaseNotes?: string;
// }

// interface ReadFileResult {
//   success: boolean;
//   content?: string;
//   error?: string;
// }

// interface AlertOptions {
//   type?: "info" | "warning" | "error";
//   title?: string;
//   message: string;
//   detail?: string;
// }

// interface ConfirmOptions {
//   type?: "question" | "warning";
//   title?: string;
//   message: string;
//   detail?: string;
//   buttons?: string[];
// }

// interface ContextMenuItem {
//   id: string;
//   label: string;
//   enabled?: boolean;
//   type?: "normal" | "separator";
// }

// interface NotificationOptions {
//   title?: string;
//   body: string;
//   silent?: boolean;
//   onClick?: boolean;
// }

// interface OpenDialogOptions {
//   title?: string;
//   defaultPath?: string;
//   filters?: { name: string; extensions: string[] }[];
//   properties?: ("openFile" | "openDirectory" | "multiSelections")[];
// }

// interface OpenDialogResult {
//   canceled: boolean;
//   filePaths: string[];
// }

// interface SaveDialogOptions {
//   title?: string;
//   defaultPath?: string;
//   filters?: { name: string; extensions: string[] }[];
// }

// interface SaveDialogResult {
//   canceled: boolean;
//   filePath?: string;
// }

// interface PrintOptions {
//   silent?: boolean;
//   printerName?: string;
// }

// interface PrintResult {
//   success: boolean;
//   errorType?: string;
// }

// interface PrinterInfo {
//   name: string;
//   displayName: string;
//   description: string;
//   status: number;
//   isDefault: boolean;
// }

// export const isElectron = (): boolean => {
//   return typeof window !== "undefined" && !!window.electronAPI?.isElectron;
// };

// export const getPlatform = (): string => {
//   if (isElectron()) {
//     return window.electronAPI?.platform || "unknown";
//   }
//   return "web";
// };

// export const showNativeAlert = async (options: AlertOptions): Promise<void> => {
//   if (isElectron()) {
//     await window.electronAPI?.showAlert(options);
//   } else {
//     alert(options.message);
//   }
// };

// export const showNativeConfirm = async (
//   options: ConfirmOptions
// ): Promise<boolean> => {
//   if (isElectron()) {
//     return (await window.electronAPI?.showConfirm(options)) ?? false;
//   }
//   return confirm(options.message);
// };

// export const showContextMenu = (menuItems: ContextMenuItem[]): void => {
//   if (isElectron()) {
//     window.electronAPI?.showContextMenu(menuItems);
//   }
// };

// export const showNativeNotification = async (
//   options: NotificationOptions
// ): Promise<boolean> => {
//   if (isElectron()) {
//     return (await window.electronAPI?.showNotification(options)) ?? false;
//   }
//   if ("Notification" in window && Notification.permission === "granted") {
//     new Notification(options.title || "OneVastra", { body: options.body });
//     return true;
//   }
//   return false;
// };

// export const showOpenDialog = async (
//   options: OpenDialogOptions
// ): Promise<OpenDialogResult> => {
//   if (isElectron()) {
//     return (
//       (await window.electronAPI?.showOpenDialog(options)) ?? {
//         canceled: true,
//         filePaths: [],
//       }
//     );
//   }
//   return { canceled: true, filePaths: [] };
// };

// export const showSaveDialog = async (
//   options: SaveDialogOptions
// ): Promise<SaveDialogResult> => {
//   if (isElectron()) {
//     return (
//       (await window.electronAPI?.showSaveDialog(options)) ?? { canceled: true }
//     );
//   }
//   return { canceled: true };
// };

// export const readFile = async (filePath: string): Promise<string | null> => {
//   if (isElectron()) {
//     const result = await window.electronAPI?.readFile(filePath);
//     if (result?.success && result.content) {
//       return result.content;
//     }
//     return null;
//   }
//   return null;
// };

// export const nativePrint = async (
//   options?: PrintOptions
// ): Promise<PrintResult> => {
//   if (isElectron()) {
//     return (await window.electronAPI?.print(options)) ?? { success: false };
//   }
//   window.print();
//   return { success: true };
// };

// export const getPrinters = async (): Promise<PrinterInfo[]> => {
//   if (isElectron()) {
//     return (await window.electronAPI?.getPrinters()) ?? [];
//   }
//   return [];
// };

// export const windowControls = {
//   minimize: () => window.electronAPI?.minimize(),
//   maximize: () => window.electronAPI?.maximize(),
//   close: () => window.electronAPI?.close(),
//   isMaximized: () =>
//     window.electronAPI?.isMaximized() ?? Promise.resolve(false),
// };

// export const getAppVersion = async (): Promise<string> => {
//   if (isElectron()) {
//     return (await window.electronAPI?.getAppVersion()) ?? "0.0.0";
//   }
//   return "0.0.0";
// };

// export const checkForUpdates = async (): Promise<UpdateCheckResult> => {
//   if (isElectron()) {
//     return (
//       (await window.electronAPI?.checkForUpdates()) ?? {
//         status: "error",
//         message: "Not available",
//       }
//     );
//   }
//   return { status: "error", message: "Not in Electron" };
// };

// export const downloadUpdate = async (): Promise<UpdateActionResult> => {
//   if (isElectron()) {
//     return (
//       (await window.electronAPI?.downloadUpdate()) ?? {
//         status: "error",
//         message: "Not available",
//       }
//     );
//   }
//   return { status: "error", message: "Not in Electron" };
// };

// export const installUpdate = (): void => {
//   if (isElectron()) {
//     window.electronAPI?.installUpdate();
//   }
// };

// export const onUpdateStatus = (
//   callback: (data: UpdateStatusData) => void
// ): (() => void) => {
//   if (isElectron()) {
//     return window.electronAPI?.onUpdateStatus(callback) ?? (() => {});
//   }
//   return () => {};
// };

// export const getNotificationsEnabled = async (): Promise<boolean> => {
//   if (isElectron()) {
//     return (await window.electronAPI?.getNotificationsEnabled()) ?? true;
//   }
//   return true;
// };

// export const setNotificationsEnabled = async (
//   enabled: boolean
// ): Promise<boolean> => {
//   if (isElectron()) {
//     return (await window.electronAPI?.setNotificationsEnabled(enabled)) ?? true;
//   }
//   return true;
// };

// export const onNotificationsEnabledChanged = (
//   callback: (enabled: boolean) => void
// ): (() => void) => {
//   if (isElectron()) {
//     return (
//       window.electronAPI?.onNotificationsEnabledChanged(callback) ?? (() => {})
//     );
//   }
//   return () => {};
// };

// export type { UpdateStatusData };
