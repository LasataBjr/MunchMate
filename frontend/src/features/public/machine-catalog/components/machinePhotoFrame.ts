// Outlines in source-image pixels. A replacement photo keeps its full frame.
const machinePhotoFrames: Partial<Record<string, { width: number; height: number; outline: [number, number][] }>> = {
  'b3fc8794-5ccd-4617-a514-d83000af21b6.jpg': {
    width: 683, height: 1024,
    outline: [
      [49, 39], [52, 31], [58, 25], [76, 26], [85, 30],
      [595, 30], [605, 25], [624, 25], [630, 31], [632, 969],
      [612, 976], [621, 986], [616, 996], [593, 996], [589, 986],
      [596, 976], [98, 976], [102, 985], [96, 996], [73, 996],
      [66, 987], [71, 977], [49, 973],
    ],
  },
  '15565afd-428f-406b-96e2-395d824bfc22.webp': {
    width: 1254, height: 1254,
    outline: [
      [237, 132], [359, 58], [381, 56], [994, 103], [994, 1122],
      [969, 1126], [970, 1134], [979, 1146], [972, 1153], [913, 1153],
      [904, 1145], [906, 1141], [917, 1138], [919, 1131], [435, 1176],
      [431, 1188], [418, 1203], [379, 1206], [366, 1198], [373, 1183],
      [366, 1176], [307, 1131], [272, 1123], [254, 1119], [249, 1113],
      [255, 1105], [237, 1094],
    ],
  },
  'db5f111e-42ce-4aa3-979e-a51062fa4ae2.jpg': {
    width: 683, height: 1024,
    outline: [
      [67, 50], [69, 31], [101, 29], [103, 35], [623, 34],
      [625, 896], [607, 917], [609, 976], [604, 990], [564, 991],
      [565, 920], [128, 920], [129, 977], [126, 990], [84, 990],
      [84, 920], [72, 906], [69, 898],
    ],
  },
}

export function getMachinePhotoClip(imageUrl: string) {
  const pathname = imageUrl.split(/[?#]/, 1)[0]
  const filename = pathname?.split('/uploads/machines/')[1]
  const frame = filename && Object.hasOwn(machinePhotoFrames, filename) ? machinePhotoFrames[filename] : undefined
  if (!frame) return undefined

  const points = frame.outline.map(([x, y]) => `${(x / frame.width * 100).toFixed(3)}% ${(y / frame.height * 100).toFixed(3)}%`)
  return `polygon(${points.join(', ')})`
}
