import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button } from '../components/Button';
import CompanyDetailsSheet from '../components/CompanyDetailsSheet';
import ConfirmDeleteDialog from '../components/ConfirmDeleteDialog';
import { MoreIcon } from '../components/icons';
import Keypad from '../components/Keypad';
import LineDetailsSheet from '../components/LineDetailsSheet';
import { BottomSheet, Dialog } from '../components/Overlays';
import detailsStyles from '../components/DetailsSheet.module.css';
import OptionSheet from '../components/OptionSheet';
import PathTrail from '../components/PathTrail';
import ScreenHeader from '../components/ScreenHeader';
import { KEYPAD_KEYS } from '../config/limits';
import { saveLineTree } from '../firebase/companies';
import {
  changedKeys,
  commitOption,
  countChanges,
  errorsAt,
  invalidKeys,
  levelByIds,
  normalizeTree,
  OptionDraft,
} from '../lib/editor';
import { errorMessage, treeErrorMessage } from '../lib/errorMessages';
import { decodePath, pathSearch } from '../lib/path';
import { deleteNode, resolvePath } from '../lib/tree';
import {
  validateOptionLabel,
  validateOptionNote,
  validateTree,
  wouldWipeMenu,
} from '../lib/validation';
import { he } from '../strings/he';
import type { Company, MenuNode, NodeAfter, PhoneLine } from '../types';
import CompanyGate from './CompanyGate';
import NotFoundPage from './NotFoundPage';
import styles from './pages.module.css';

interface EditState {
  originalKey: string | null; // null = a new option
  draft: OptionDraft;
}

type ConfirmState = { reason: 'delete' } | { reason: 'switch'; after: NodeAfter };

const blankDraft = (key: string): OptionDraft => ({ key, label: '', note: '', after: 'end' });

const EditorScreen: React.FC<{ company: Company; line: PhoneLine }> = ({ company, line }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requested = decodePath(searchParams.get('path'));

  // Every edit happens on this local copy until "שמירה".
  const [tree, setTree] = useState<MenuNode[]>(line.tree);
  const [edit, setEdit] = useState<EditState | null>(null);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [sheetSubmitted, setSheetSubmitted] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  // Company and number details can be saved from here, so the header follows the latest copy.
  const [info, setInfo] = useState(company);
  const [panel, setPanel] = useState<'menu' | 'company' | 'line' | null>(null);
  const currentLine = info.lines.find((candidate) => candidate.id === line.id);

  const saved = useMemo(() => normalizeTree(line.tree), [line.tree]);
  const normalized = useMemo(() => normalizeTree(tree), [tree]);
  const changeCount = countChanges(saved, normalized);
  const errors = useMemo(() => (submitted ? validateTree(normalized) : []), [submitted, normalized]);
  const wipes = submitted && wouldWipeMenu(saved, normalized);

  // The editor only shows menus; a path that ends on a result shows the menu it was pressed in.
  const resolved = resolvePath(tree, requested);
  const keys = resolved.result ? resolved.keys.slice(0, -1) : resolved.keys;
  const chain = resolved.result ? resolved.chain.slice(0, -1) : resolved.chain;
  const { level } = resolved;
  const atTop = keys.length === 0;

  const base = `/c/${company.id}/${line.id}`;
  const editUrl = (path: readonly string[]) => `${base}/edit${pathSearch(path)}`;
  const viewUrl = (path: readonly string[]) => `${base}${pathSearch(path)}`;

  useEffect(() => {
    if (changeCount === 0) return undefined;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changeCount]);

  const requestExit = () => (changeCount > 0 ? setLeaving(true) : navigate(viewUrl(keys)));

  const openOption = (key: string, node: MenuNode | undefined) => {
    setSheetSubmitted(false);
    setEdit({
      originalKey: node ? key : null,
      draft: node
        ? { key, label: node.label, note: node.note ?? '', after: node.after }
        : blankDraft(key),
    });
  };

  const existing = edit?.originalKey ? level.find((node) => node.key === edit.originalKey) : undefined;
  const childCount = existing?.children.length ?? 0;

  const draftErrors = (draft: OptionDraft) => {
    const label = validateOptionLabel(draft.label);
    const note = validateOptionNote(draft.note);
    return {
      label: label ? errorMessage(label, 'option') : undefined,
      note: note ? errorMessage(note, 'note') : undefined,
    };
  };

  // Applies the open option to the local menu, or shows what's wrong with it.
  const applyEdit = (): MenuNode[] | null => {
    if (!edit) return null;
    const problems = draftErrors(edit.draft);
    if (problems.label || problems.note) {
      setSheetSubmitted(true);
      return null;
    }
    return commitOption(tree, keys, edit.originalKey, edit.draft, crypto.randomUUID());
  };

  const finishEdit = () => {
    const next = applyEdit();
    if (!next) return;
    setTree(next);
    setEdit(null);
  };

  const openSubmenu = () => {
    const next = applyEdit();
    if (!next || !edit) return;
    setTree(next);
    setEdit(null);
    navigate(editUrl([...keys, edit.draft.key]));
  };

  const changeAfter = (after: NodeAfter) => {
    if (!edit) return;
    if (edit.draft.after === 'submenu' && after !== 'submenu' && childCount > 0) {
      setConfirm({ reason: 'switch', after });
      return;
    }
    setEdit({ ...edit, draft: { ...edit.draft, after } });
  };

  const removeOption = () => {
    if (!edit) return;
    if (edit.originalKey !== null) setTree(deleteNode(tree, keys, edit.originalKey));
    setConfirm(null);
    setEdit(null);
  };

  const requestDelete = () => {
    if (edit && edit.originalKey !== null && childCount > 0) setConfirm({ reason: 'delete' });
    else removeOption();
  };

  const confirmDialog = () => {
    if (!edit || !confirm) return;
    if (confirm.reason === 'delete') {
      removeOption();
      return;
    }
    setEdit({ ...edit, draft: { ...edit.draft, after: confirm.after } });
    setConfirm(null);
  };

  const save = async () => {
    if (saving || changeCount === 0) return;
    setSubmitted(true);
    setSaveFailed(false);
    if (wouldWipeMenu(saved, normalized) || validateTree(normalized).length > 0) return;
    setSaving(true);
    try {
      await saveLineTree(company.id, line.id, normalized);
      navigate(viewUrl(keys), { replace: true });
    } catch (error) {
      console.error('Saving menu failed', error);
      setSaveFailed(true);
      setSaving(false);
    }
  };

  const nodeErrors = edit?.originalKey ? errorsAt(errors, [...keys, edit.originalKey]) : [];
  const childrenError =
    edit?.draft.after === 'submenu'
      ? nodeErrors.find((error) => error.field === 'children')
      : undefined;
  const sheetProblems = sheetSubmitted ? draftErrors(edit?.draft ?? blankDraft('')) : {};

  let bannerText: string | null = null;
  if (wipes) bannerText = he.editor.wipesMenu;
  else if (errors.length > 0) bannerText = he.editor.fixErrors;
  else if (saveFailed) bannerText = he.errors.saveFailed;

  return (
    <div className={styles.page}>
      <ScreenHeader
        title={he.editor.header}
        subtitle={
          <>
            {info.name} · {currentLine?.label ?? line.label}
          </>
        }
        onBack={atTop ? undefined : () => navigate(editUrl(keys.slice(0, -1)))}
        onClose={requestExit}
      />
      <div className={styles.hintRow}>
        <p className={styles.eyebrow}>{he.editor.hint}</p>
        <button
          type="button"
          className={styles.iconAction}
          aria-label={he.editor.more}
          onClick={() => setPanel('menu')}
        >
          <MoreIcon />
        </button>
      </div>
      {!atTop && <PathTrail keys={keys} />}
      <h1 className={styles.title}>
        {atTop ? he.menu.mainMenu : chain[chain.length - 1]?.label}
      </h1>
      <Keypad
        mode="edit"
        level={level}
        onSelect={openOption}
        changedKeys={changedKeys(levelByIds(saved, chain), levelByIds(normalized, chain))}
        invalidKeys={invalidKeys(errors, keys)}
      />
      {bannerText && (
        <p className={styles.banner} role="alert">
          {bannerText}
        </p>
      )}
      <div className={styles.editorBar}>
        <p className={styles.unsaved}>
          {changeCount > 0 ? he.editor.unsaved(changeCount) : he.editor.noChanges}
        </p>
        <Button fullWidth={false} disabled={changeCount === 0 || saving} onClick={save}>
          {saving ? he.editor.saving : he.editor.save}
        </Button>
      </div>

      {edit && (
        <OptionSheet
          open={confirm === null}
          draft={edit.draft}
          onChange={(draft) => setEdit({ ...edit, draft })}
          availableKeys={KEYPAD_KEYS.filter(
            (key) => key === edit.originalKey || !level.some((node) => node.key === key)
          )}
          childCount={childCount}
          depth={keys.length + 1}
          errors={{
            ...sheetProblems,
            after: childrenError ? treeErrorMessage(childrenError) : undefined,
          }}
          onAfterChange={changeAfter}
          onEditSubmenu={openSubmenu}
          onDelete={requestDelete}
          onDone={finishEdit}
          onClose={() => setEdit(null)}
        />
      )}
      {edit && confirm && (
        <ConfirmDeleteDialog
          open
          reason={confirm.reason}
          keyName={edit.originalKey ?? edit.draft.key}
          childCount={childCount}
          onConfirm={confirmDialog}
          onCancel={() => setConfirm(null)}
        />
      )}
      <BottomSheet open={panel === 'menu'} title={he.editor.detailsTitle} onClose={() => setPanel(null)}>
        <div className={detailsStyles.menu}>
          <Button variant="outline" onClick={() => setPanel('company')}>
            {he.editor.editCompany}
          </Button>
          <Button variant="outline" onClick={() => setPanel('line')}>
            {he.editor.editLine}
          </Button>
        </div>
      </BottomSheet>
      {panel === 'company' && (
        <CompanyDetailsSheet
          company={info}
          onSaved={(updated) => {
            setInfo(updated);
            setPanel(null);
          }}
          onClose={() => setPanel(null)}
        />
      )}
      {panel === 'line' && currentLine && (
        <LineDetailsSheet
          company={info}
          line={currentLine}
          onSaved={(updated) => {
            setInfo(updated);
            setPanel(null);
          }}
          onClose={() => setPanel(null)}
        />
      )}
      <Dialog open={leaving} title={he.editor.leaveTitle} onClose={() => setLeaving(false)}>
        <p className={styles.dialogText}>{he.editor.leaveText}</p>
        <Button variant="danger" onClick={() => navigate(viewUrl(keys))}>
          {he.editor.leaveConfirm}
        </Button>
        <Button variant="outline" onClick={() => setLeaving(false)}>
          {he.editor.leaveStay}
        </Button>
      </Dialog>
    </div>
  );
};

const EditorPage: React.FC = () => {
  const { companyId, lineId } = useParams();
  return (
    <CompanyGate companyId={companyId}>
      {(company) => {
        const line = company.lines.find((candidate) => candidate.id === lineId);
        return line ? <EditorScreen key={line.id} company={company} line={line} /> : <NotFoundPage />;
      }}
    </CompanyGate>
  );
};

export default EditorPage;
