import { useLocation, useNavigate } from 'react-router'

export function useBack(fallback: string) {
  const { state } = useLocation()
  const navigate = useNavigate()
  return () => {
    if (state?.fromList) navigate(-1)
    else navigate(fallback, { replace: true })
  }
}
