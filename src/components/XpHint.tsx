import { useTranslation } from 'react-i18next';
import { useProgress } from '../game/ProgressContext.tsx';

// "+10 veren" next to a button that earns XP. Hidden for screen readers, the button says it.
export default function XpHint({ xp }: { xp: number | undefined }) {
    const { t } = useTranslation();
    const { gameVisible } = useProgress();
    if (!xp || !gameVisible) return null;
    return (
        <span className="xp-hint" aria-hidden="true">
            {t('game.gained', { xp })}
        </span>
    );
}
