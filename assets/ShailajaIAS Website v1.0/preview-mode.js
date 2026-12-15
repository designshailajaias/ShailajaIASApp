/* Shared locked/preview mode for the mentorship shells.
   Loaded as a helmet <script> by Mentorship Phone, Mentorship Shell Website and
   Mentorship Landing, so all three reference ONE implementation.

   Usage inside a DCLogic class:
     const pm = PreviewMode.for(this);            // reads this.props.previewLocked
     pm.locked                                    // boolean
     pm.guard(handler)                            // no-op + toast when locked
     pm.disabled(otherwiseDisabled)               // true when locked
     pm.toastVisible / pm.toastText               // for the toast element
     pm.joinLabel / pm.joinPrice / pm.onJoin      // sticky Join Now bar
*/
(function (root) {
  const TOAST_TEXT = 'Join our program to unlock this feature';
  const TOAST_MS = 2200;

  function truthy(v) {
    return v === true || v === 'true' || v === 1 || v === '1';
  }

  function ensureState(cmp) {
    if (!cmp.state || cmp.state.__pmToast === undefined) {
      // seed lazily without clobbering existing state
      cmp.state = Object.assign({ __pmToast: 0 }, cmp.state || {});
    }
  }

  const PreviewMode = {
    TOAST_TEXT,

    isLocked(props) {
      return truthy((props || {}).previewLocked);
    },

    for(cmp) {
      ensureState(cmp);
      const props = cmp.props || {};
      const locked = PreviewMode.isLocked(props);

      const fire = () => {
        cmp.setState({ __pmToast: Date.now() });
        clearTimeout(cmp.__pmTimer);
        cmp.__pmTimer = setTimeout(() => cmp.setState({ __pmToast: 0 }), TOAST_MS);
      };

      return {
        locked,
        guard: fn => (locked ? fire : (fn || (() => {}))),
        disabled: otherwise => (locked ? true : !!otherwise),
        toastVisible: locked && !!cmp.state.__pmToast,
        toastText: TOAST_TEXT,
        joinLabel: props.joinLabel || 'Join Now',
        joinPrice: props.joinPrice || '',
        joinNote: props.joinNote || 'Preview only — tabs are browsable, actions are locked.',
        onJoin: props.onJoin || (() => {}),

        toastStyle: {
          position: 'fixed', left: '50%', bottom: '92px', transform: 'translateX(-50%)',
          zIndex: 60, maxWidth: '320px', textAlign: 'center',
          padding: '9px 16px', borderRadius: '999px',
          fontSize: '12.5px', lineHeight: 1.4,
          color: 'var(--color-bg)', background: 'var(--color-neutral-900)',
          boxShadow: 'var(--shadow-lg)',
          display: locked && cmp.state.__pmToast ? 'block' : 'none',
        },

        barStyle: {
          position: 'sticky',
          top: typeof props.stickyOffset === 'number' ? props.stickyOffset + 'px'
            : (props.stickyOffset || '0px'),
          zIndex: 30,
          display: locked && props.showJoinBar !== false && props.showJoinBar !== 'false' ? 'flex' : 'none',
          alignItems: 'center', gap: 'var(--space-3)',
          padding: 'var(--space-2) var(--space-4)',
          background: 'var(--color-accent-100)',
          borderBottom: '1px solid var(--color-accent-300)',
        },
        lockNoteStyle: {
          fontSize: '11px', color: 'var(--color-accent-700)',
          letterSpacing: '0.06em', textTransform: 'uppercase',
        },
      };
    },

    cleanup(cmp) {
      clearTimeout(cmp.__pmTimer);
    },
  };

  const GROUND_WHITE = {
    '--color-bg': '#fdfcfa',
    '--color-surface': '#f5f3ef',
    '--color-neutral-100': '#f7f5f2',
    '--color-neutral-200': '#efede8',
    '--color-neutral-300': '#e4e1da',
    '--color-divider': '#e5e2db',
  };

  /* Ground-tone override shared by the landing page and both shells.
     Scopes the tokens to the component root AND paints the body, which sits
     above #dc-root and so cannot inherit a root-scoped custom property. */
  const GroundTheme = {
    WHITE: GROUND_WHITE,
    isWhite(props) {
      const v = (props || {}).whiteBg;
      return v === true || v === 'true';
    },
    apply(el, white) {
      if (!el) return;
      Object.keys(GROUND_WHITE).forEach(k => {
        if (white) el.style.setProperty(k, GROUND_WHITE[k]);
        else el.style.removeProperty(k);
      });
      if (typeof document !== 'undefined' && document.body) {
        document.body.style.background = white ? GROUND_WHITE['--color-neutral-200'] : '';
      }
    },
  };

  root.GroundTheme = GroundTheme;
  root.PreviewMode = PreviewMode;
})(typeof window !== 'undefined' ? window : globalThis);
