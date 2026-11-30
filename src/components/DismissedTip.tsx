import { DISMISS_REASONS } from '../constants/dismissReasons.ts';
import type { DismissReason, Suggestion } from '../types/api.ts';
import Mascot from './Mascot.tsx';
import { useTranslation } from 'react-i18next';

interface DismissedTipProps {
    book: Pick<Suggestion, 'id' | 'title'>;
    reason: DismissReason | null; // null until the student picked a reason (picking is optional)
    busy: boolean;
    onReason: (reason: DismissReason) => void;
    onUndo: () => void;
}

// What is left of a tip after "Niet voor mij": Bo confirms it, asks (optionally) why, and offers
// an undo for a mistap. Renders its own grid column, like BookCard.
export default function DismissedTip({ book, reason, busy, onReason, onUndo }: DismissedTipProps) {
    const { t } = useTranslation();
    return (
        <div className="col">
            <article className="card h-100 dismissed-tip" aria-label={book.title}>
                <div className="card-body d-flex flex-column gap-3">
                    <div className="d-flex align-items-start gap-3">
                        <Mascot mood={reason ? 'happy' : 'think'} size={56} />
                        <div>
                            <h2 className="h6 mb-1 text-body-secondary">{book.title}</h2>
                            <p className="mb-0" role="status">
                                {reason ? t('dismiss.thanks') : t('dismiss.done')}
                            </p>
                        </div>
                    </div>
                    {!reason && (
                        <div>
                            <p className="small mb-2">{t('dismiss.why')}</p>
                            <div
                                className="d-flex flex-wrap gap-2"
                                role="group"
                                aria-label={t('dismiss.reasonsLabel', { title: book.title })}
                            >
                                {DISMISS_REASONS.map((option) => (
                                    <button
                                        key={option}
                                        type="button"
                                        className="btn btn-outline-primary btn-sm"
                                        disabled={busy}
                                        onClick={() => onReason(option)}
                                    >
                                        {t(`dismiss.reasons.${option}`)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    <div className="mt-auto">
                        <button
                            type="button"
                            className="btn btn-link btn-sm p-0"
                            disabled={busy}
                            aria-label={t('dismiss.undoLabel', { title: book.title })}
                            onClick={onUndo}
                        >
                            <i className="bi bi-arrow-counterclockwise me-1" aria-hidden="true" />
                            {t('dismiss.undo')}
                        </button>
                    </div>
                </div>
            </article>
        </div>
    );
}
