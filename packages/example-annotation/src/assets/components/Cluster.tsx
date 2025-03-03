import * as React from "react"
import { Scene } from "spec-cluster"

export default function Cluster() {
  return (
    <Scene
      controls={{
        minAzimuthAngle: -Math.PI / 4,
        maxAzimuthAngle: Math.PI / 4,
        minPolarAngle: Math.PI / 6,
        maxPolarAngle: Math.PI - Math.PI / 6,
        maxDistance: 120,
        minDistance: 5,
      }}
      onSpecClick={point => {
        console.log(point)
      }}
    />
  )
}
