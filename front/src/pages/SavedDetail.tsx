import { useParams } from 'react-router-dom'

// WU-01: 빈 페이지. WU-03 에서 구현한다.
export default function SavedDetail() {
  const { id } = useParams()
  return (
    <section>
      <h1>저장 상세</h1>
      <p className="muted">준비 중인 화면입니다. ({id})</p>
    </section>
  )
}
