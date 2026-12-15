import { Toaster } from "@/components/ui/sonner"
import { PortailUsager } from "@/pages/PortailUsager"

export default function App() {
  return (
    <>
      <PortailUsager />
      <Toaster position="bottom-right" richColors={false} />
    </>
  )
}
