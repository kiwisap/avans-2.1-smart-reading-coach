import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, errorMessage } from '../api/client.ts';
import { useAuth } from '../auth/AuthContext.tsx';
import AdviceStatsCard from '../components/AdviceStatsCard.tsx';
import Alert from '../components/Alert.tsx';
import Button from '../components/Button.tsx';
import LinkStudentsDialog from '../components/LinkStudentsDialog.tsx';
import Skeleton from '../components/Skeleton.tsx';
import type { StudentSummary } from '../types/api.ts';
import { useTranslation } from 'react-i18next';

// After this many days without doing anything a student needs attention: a teacher with thirty
// students sees at a glance who to talk to.
const ATTENTION_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

function daysSince(iso: string | null, now: number): number | null {
    return iso === null ? null : Math.floor((now - new Date(iso).getTime()) / DAY_MS);
}

const needsAttention = (days: number | null) => days === null || days >= ATTENTION_DAYS;

export default function StudentsPage() {
    const { t } = useTranslation();
    const { token } = useAuth();
    const [students, setStudents] = useState<StudentSummary[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    const [reloadKey, setReloadKey] = useState(0); // raised by the retry button and after linking
    const [linkOpen, setLinkOpen] = useState(false);
    const [now] = useState(() => Date.now());

    useEffect(() => {
        let cancelled = false;
        apiFetch<{ students: StudentSummary[] }>('/students', { token })
            .then((data) => {
                if (!cancelled) setStudents(data.students);
            })
            .catch((err: unknown) => {
                if (!cancelled) setError(errorMessage(err));
            });
        return () => {
            cancelled = true;
        };
    }, [token, reloadKey]);

    function retry() {
        setError(null);
        setReloadKey((key) => key + 1);
    }

    function closeLink(changed: boolean) {
        setLinkOpen(false);
        if (changed) retry();
    }

    return (
        <section>
            <header className="mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
                <h1 className="page-title mb-0">
                    <i className="bi bi-people me-2" aria-hidden="true" />
                    {t('students.title')}
                </h1>
                <Button icon="bi-person-plus" onClick={() => setLinkOpen(true)}>
                    {t('students.linkButton')}
                </Button>
            </header>
            <AdviceStatsCard reloadKey={reloadKey} />
            {error && <Alert onRetry={retry}>{error}</Alert>}
            {!students && !error && <Skeleton lines={4} label={t('students.loading')} />}
            {students?.length === 0 && (
                <div className="text-center py-5">
                    <i
                        className="bi bi-person-plus display-4 text-body-secondary"
                        aria-hidden="true"
                    />
                    <h2 className="h4 mt-3">{t('students.emptyTitle')}</h2>
                    <p className="text-body-secondary">{t('students.emptyHint')}</p>
                </div>
            )}
            {students && students.length > 0 && (
                <p className="small text-body-secondary mb-2">
                    {t('students.attentionHint', { days: ATTENTION_DAYS })}
                </p>
            )}
            {students && students.length > 0 && (
                <ul className="list-group shadow-sm">
                    {[...students]
                        .map((student) => ({
                            ...student,
                            days: daysSince(student.lastActiveAt, now),
                        }))
                        .sort(
                            (a, b) =>
                                Number(needsAttention(b.days)) - Number(needsAttention(a.days)) ||
                                a.name.localeCompare(b.name, 'nl'),
                        )
                        .map((student) => (
                            <li
                                key={student.id}
                                className="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2 py-3"
                            >
                                <span className="d-flex align-items-center gap-3">
                                    <i
                                        className="bi bi-person-circle fs-3 text-body-secondary"
                                        aria-hidden="true"
                                    />
                                    <span>
                                        <Link
                                            to={`/students/${student.id}`}
                                            className="fw-semibold"
                                        >
                                            {student.name}
                                        </Link>
                                        <br />
                                        <span className="text-body-secondary small">
                                            {student.email}
                                        </span>
                                        <br />
                                        <span className="small">
                                            {t('students.stats', {
                                                read: student.read,
                                                onList: student.onList,
                                                xp: student.xp,
                                            })}
                                            {' · '}
                                            {student.days === null
                                                ? t('students.neverActive')
                                                : student.days === 0
                                                  ? t('students.activeToday')
                                                  : t('students.activeDaysAgo', {
                                                        count: student.days,
                                                    })}
                                        </span>
                                    </span>
                                </span>
                                <span className="d-flex flex-wrap gap-2">
                                    {needsAttention(student.days) && (
                                        <span
                                            className="badge rounded-pill border bg-warning-subtle text-warning-emphasis border-warning-subtle"
                                            aria-label={t('students.attentionLabel', {
                                                name: student.name,
                                                days: ATTENTION_DAYS,
                                            })}
                                        >
                                            <i
                                                className="bi bi-exclamation-circle me-1"
                                                aria-hidden="true"
                                            />
                                            {t('students.attention')}
                                        </span>
                                    )}
                                    <span
                                        className={`badge rounded-pill border ${
                                            student.hasProfile
                                                ? 'bg-success-subtle text-success-emphasis border-success-subtle'
                                                : 'bg-body-secondary text-body-emphasis'
                                        }`}
                                    >
                                        <i
                                            className={`bi ${student.hasProfile ? 'bi-check-circle-fill' : 'bi-circle'} me-1`}
                                            aria-hidden="true"
                                        />
                                        {student.hasProfile
                                            ? t('students.hasProfile')
                                            : t('students.noProfile')}
                                    </span>
                                </span>
                            </li>
                        ))}
                </ul>
            )}
            <LinkStudentsDialog open={linkOpen} onClose={closeLink} />
        </section>
    );
}
