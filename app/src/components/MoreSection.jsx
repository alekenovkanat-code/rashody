import AboutCard from './AboutCard.jsx'
import FeedbackForm from './FeedbackForm.jsx'
import InstallHint from './InstallHint.jsx'

// Показывает раздел «Ещё»: резервную копию, установку на телефон, описание и обратную связь
function MoreSection({ hidden, children }) {
  return (
    <section id="more-section" aria-label="Ещё" hidden={hidden}>
      {/* Две колонки примерно равной высоты; левая шире, чтобы кнопки копии и выбор файла стояли в одну строку */}
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] items-start gap-4">
        <div className="min-w-0 flex flex-col gap-4">
          {children}
          <InstallHint />
        </div>
        <div className="min-w-0 flex flex-col gap-4">
          <AboutCard />
          <FeedbackForm />
        </div>
      </div>
    </section>
  )
}

export default MoreSection
