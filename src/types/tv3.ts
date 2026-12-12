/**
 * Contratos tipados baseados na norma ABNT NBR 25608:2025 (TV 3.0 WebServices)
 * e ABNT NBR 25609:2025 (Perfis de Receptor).
 */

export const RECEIVER_PROFILE_IDS = ['limited', 'medium', 'advanced'] as const

export type ReceiverProfileId = (typeof RECEIVER_PROFILE_IDS)[number]

export type ReceiverType = 'builtInDisplay' | 'gateway' | 'setTopBox'

export type ReceiverResolutionProfile = '4K@60fps' | '4K@120fps' | '8K@60fps'

/** Os 9 perfis normativos previstos na ABNT NBR 25609:2025. */
export type ReceiverProfile = `${ReceiverType} ${ReceiverResolutionProfile}`

export type DisplayLayerType = 'video' | 'graphics'

/** Camadas lógicas do monitor conforme Seção 10.2.1 da ABNT NBR 25608:2025. */
export interface DisplayLayer {
  type: DisplayLayerType
  width: number
  height: number
}

/** Dimensões físicas da tela em milímetros (exclusivo de receptores builtInDisplay). */
export interface PhysicalScreenSize {
  width: number
  height: number
}

export type InputDeviceType =
  | 'camera'
  | 'microphone'
  | 'mouse'
  | 'keyboard'
  | 'pointer'
  | 'touchscreen'

export type NetworkInterfaceType = 'wired' | 'wireless'

export interface NetworkInterfaceInfo {
  interfaceType: NetworkInterfaceType
  name?: string
  active: boolean
}

export type GeolocationSource =
  | 'gnss'
  | 'wifi'
  | 'mobileNetwork'
  | 'zip'
  | 'tbsat'
  | 'ip'

export type RecognitionModuleType =
  | 'voiceRecognition'
  | 'handPoseRecognition'
  | 'faceExpressionRecognition'
  | 'touch'
  | 'eyeGaze'

export type SensoryEffectType =
  | 'LightType'
  | 'ScentType'
  | 'WindType'
  | 'TemperatureType'
  | 'VibrationType'
  | 'SprayingType'
  | 'FogType'

/**
 * Payload completo de capacidades estáticas e dinâmicas do receptor TV 3.0.
 * `physicalScreenSize` e `videoRefreshRate` são opcionais porque a norma
 * os restringe a receptores `builtInDisplay` (omitidos em `setTopBox` e `gateway`).
 */
export interface PlatformCapabilities {
  manufacturer: string
  model: string
  operatingSystem: string
  operatingSystemVersion: string
  versionPRP: string
  versionTV30AoP: string
  receiverUUID: string
  receiverProfile: ReceiverProfile
  physicalScreenSize?: PhysicalScreenSize
  videoRefreshRate?: number
  inputDevices: InputDeviceType[]
  displayLayers: DisplayLayer[]
  availableVolatileMemory: number
  availableNonVolatileMemory: number
  hasNetworkConnectivity: boolean
  hasInternetConnectivity: boolean
  networkInterfaces: NetworkInterfaceInfo[]
  availableHDVideoPlayers: number
  availableUHD1VideoPlayers: number
  currentInputDevices: InputDeviceType[]
  zipCode?: string
  audioMixerVolume: number
  friendlyName: string
  availableGeolocationSources: GeolocationSource[]
  recognitionModules: RecognitionModuleType[]
  sensoryEffectTypes: SensoryEffectType[]
}

export interface PlatformCapabilitiesResponse {
  platformCapabilities: PlatformCapabilities
}

export interface Tv3ApiErrorResponse {
  error: {
    code: number
    description: string
  }
}

export function isReceiverProfileId(value: string): value is ReceiverProfileId {
  return (RECEIVER_PROFILE_IDS as readonly string[]).includes(value)
}
