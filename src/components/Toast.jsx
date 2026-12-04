import { useCart } from '../context/CartContext'
import { CheckCircle2, Info, AlertCircle } from 'lucide-react'

const Toast = () => {
  const { toast } = useCart()

  if (!toast.visible) return null

  const icons = {
    success: <CheckCircle2 size={18} />,
    info: <Info size={18} />,
    error: <AlertCircle size={18} />
  }

  return (
    <div className="toast-wrap" role="status" aria-live="polite">
      <div className={`toast-box ${toast.type || 'info'}`}>
        {icons[toast.type] || icons.info}
        <span>{toast.message}</span>
      </div>
    </div>
  )
}

export default Toast
