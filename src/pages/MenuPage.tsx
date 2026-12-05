import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnchorButton, Button, LinkButton } from '../components/Button';
import EmptyState from '../components/EmptyState';
import { EmptyMenuIcon, PhoneIcon } from '../components/icons';
import Keypad from '../components/Keypad';
import NoteBox from '../components/NoteBox';
import PathCard from '../components/PathCard';
import PathTrail from '../components/PathTrail';
import ScreenHeader from '../components/ScreenHeader';
import SearchField from '../components/SearchField';
import SearchResults from '../components/SearchResults';
import { copyText } from '../lib/clipboard';
import { buildDialLink } from '../lib/dial';
import { formatPathForCopy, formatRelativeTime } from '../lib/format';
import { decodePath, pathSearch } from '../lib/path';
import { searchCompany } from '../lib/search';
import { resolvePath } from '../lib/tree';
import { he } from '../strings/he';
import type { Company, PhoneLine } from '../types';
import CompanyGate from './CompanyGate';
import NotFoundPage from './NotFoundPage';
import styles from './pages.module.css';

interface ScreenProps {
  company: Company;
  line: PhoneLine;
}

const lineSubtitle = (line: PhoneLine) => (
  <>
    {line.label} · <bdi dir="ltr">{line.phoneNumber}</bdi>
  </>
);

const useLineUrls = ({ company, line }: ScreenProps) => {
  const base = `/c/${company.id}/${line.id}`;
  return {
    level: (keys: readonly string[]) => `${base}${pathSearch(keys)}`,
    edit: (keys: readonly string[]) => `${base}/edit${pathSearch(keys)}`,
    // A company with one number skips the "choose a number" screen, so back goes home.
    exit: company.lines.length === 1 ? '/' : `/c/${company.id}`,
  };
};

const EmptyMenuScreen: React.FC<ScreenProps> = (props) => {
  const { line } = props;
  const navigate = useNavigate();
  const urls = useLineUrls(props);

  return (
    <div className={styles.page}>
      <ScreenHeader
        title={props.company.name}
        subtitle={lineSubtitle(line)}
        onBack={() => navigate(urls.exit)}
      />
      <EmptyState icon={<EmptyMenuIcon />} title={he.emptyMenu.title} text={he.emptyMenu.text}>
        <LinkButton to={urls.edit([])}>{he.emptyMenu.map}</LinkButton>
        <AnchorButton variant="outline" href={buildDialLink(line.phoneNumber, [])}>
          <span>
            {he.emptyMenu.dialTo}
            <bdi dir="ltr">{line.phoneNumber}</bdi>
          </span>
          <PhoneIcon />
        </AnchorButton>
      </EmptyState>
    </div>
  );
};

const LevelScreen: React.FC<
  ScreenProps & { keys: string[]; level: PhoneLine['tree']; title: string }
> = (props) => {
  const { company, line, keys, level } = props;
  const navigate = useNavigate();
  const urls = useLineUrls(props);
  const atTop = keys.length === 0;
  const location = useLocation();
  const [query, setQuery] = useState('');
  const searching = query.trim() !== '';
  const groups = useMemo(
    () => (searching ? searchCompany(company.lines, query, line.id) : []),
    [searching, company.lines, query, line.id]
  );

  // Opening a result (or going back) starts a fresh, unsearched screen.
  useEffect(() => setQuery(''), [location.pathname, location.search]);

  return (
    <div className={styles.page}>
      <ScreenHeader
        title={company.name}
        subtitle={lineSubtitle(line)}
        onBack={() => navigate(atTop ? urls.exit : urls.level(keys.slice(0, -1)))}
        onClose={atTop ? undefined : () => navigate(urls.level([]))}
      />
      {!searching && atTop && (
        <>
          <p className={styles.eyebrow}>{he.menu.startHere}</p>
          <h1 className={styles.title}>{he.menu.mainMenu}</h1>
        </>
      )}
      {!searching && !atTop && (
        <>
          <PathTrail keys={keys} />
          <h1 className={styles.title}>{props.title}</h1>
        </>
      )}
      <SearchField
        value={query}
        onChange={setQuery}
        placeholder={he.search.placeholder}
        label={he.search.label}
      />
      {searching ? (
        <SearchResults
          companyId={company.id}
          groups={groups}
          query={query}
          onBackToKeypad={() => setQuery('')}
        />
      ) : (
        <>
          <Keypad
            mode="browse"
            level={level}
            onSelect={(key, node) => node && navigate(urls.level([...keys, key]))}
          />
          {!atTop && (
            <AnchorButton variant="outline" href={buildDialLink(line.phoneNumber, keys)}>
              {he.menu.dialUpToHere(keys.join(' · '))}
            </AnchorButton>
          )}
          <div className={styles.actions}>
            <LinkButton variant="link" to={urls.edit(keys)}>
              {he.menu.edit}
            </LinkButton>
          </div>
        </>
      )}
    </div>
  );
};

const ResultScreen: React.FC<ScreenProps & { keys: string[]; chain: PhoneLine['tree'] }> = (
  props
) => {
  const { company, line, keys, chain } = props;
  const navigate = useNavigate();
  const urls = useLineUrls(props);
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    const ok = await copyText(formatPathForCopy(line.phoneNumber, keys));
    setCopied(ok ? 'done' : 'failed');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied('idle'), 2000);
  };

  const notes = chain.filter((node) => node.note).map((node) => node.note as string);

  return (
    <div className={styles.page}>
      <ScreenHeader
        title={company.name}
        subtitle={lineSubtitle(line)}
        onBack={() => navigate(urls.level(keys.slice(0, -1)))}
        onClose={() => navigate(urls.level([]))}
      />
      <h1 className={styles.title}>{he.result.title}</h1>
      <PathCard
        phoneNumber={line.phoneNumber}
        steps={chain.map((node) => ({ key: node.key, label: node.label }))}
      />
      {notes.length > 0 && (
        <ul className={styles.notes}>
          {notes.map((note, index) => (
            // eslint-disable-next-line react/no-array-index-key
            <li key={`${index}-${note}`}>
              <NoteBox>{note}</NoteBox>
            </li>
          ))}
        </ul>
      )}
      <p className={styles.updated}>
        {he.result.updated(formatRelativeTime(line.updatedAt.toDate()))}
      </p>
      <AnchorButton href={buildDialLink(line.phoneNumber, keys)}>
        {he.result.dial} <PhoneIcon />
      </AnchorButton>
      <div className={styles.actions}>
        <Button variant="link" onClick={copy}>
          {copied === 'done' ? he.result.copied : he.result.copy}
        </Button>
        <span role="status" hidden={copied !== 'failed'}>
          {he.result.copyFailed}
        </span>
        <LinkButton variant="link" to={urls.edit(keys.slice(0, -1))}>
          {he.result.wrong}
        </LinkButton>
      </div>
      <p className={styles.footnote}>
        {he.result.disclaimer} <Link to="/about">{he.common.about}</Link>
      </p>
    </div>
  );
};

const MenuScreen: React.FC<ScreenProps> = ({ company, line }) => {
  const [searchParams] = useSearchParams();
  const requested = decodePath(searchParams.get('path'));

  if (line.tree.length === 0) return <EmptyMenuScreen company={company} line={line} />;

  const { keys, chain, level, result } = resolvePath(line.tree, requested);
  if (result) return <ResultScreen company={company} line={line} keys={keys} chain={chain} />;

  const title = chain.length > 0 ? chain[chain.length - 1].label : '';
  return (
    <LevelScreen company={company} line={line} keys={keys} level={level} title={title} />
  );
};

const MenuPage: React.FC = () => {
  const { companyId, lineId } = useParams();
  return (
    <CompanyGate companyId={companyId}>
      {(company) => {
        const line = company.lines.find((candidate) => candidate.id === lineId);
        return line ? <MenuScreen company={company} line={line} /> : <NotFoundPage />;
      }}
    </CompanyGate>
  );
};

export default MenuPage;
