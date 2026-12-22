import AboutCard from './AboutCard.jsx'
import FeedbackForm from './FeedbackForm.jsx'
import InstallHint from './InstallHint.jsx'

// Показывает раздел «Ещё»: резервную копию, установку на телефон, описание и обратную связь
function MoreSection({ hidden, children }) {
  return (
    <section id="more-section" aria-label="Ещё" hidden={hidden}>
      <div className="grid grid-cols-1 md:grid-cols-2 items-start gap-4">
        {children}
        <div className="min-w-0 flex flex-col gap-4">
          <InstallHint />
          <AboutCard />
          <FeedbackForm />
        </div>
      </div>
    </section>
  )
}

export default MoreSection
