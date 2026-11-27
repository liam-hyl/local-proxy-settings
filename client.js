/**
 * Browser half: one preference row in Settings → General that edits the local
 * proxy port through the shared configuration form for this plugin entry.
 */
window.__ModuleLoader__.load({
  id: '@local/local-proxy-settings',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'local-proxy'
    const ENTRY_ID = 'local-proxy-settings'
    const ROW_ID = 'local-proxy-port'

    const messages = {
      en: {
        title: 'Local proxy port',
        description: 'Every conversation tells the model about this proxy. A saved port applies from the next request.',
        current: 'Current proxy',
        save: 'Save',
        saved: 'Saved',
        failed: 'Could not save. Try again.',
        invalid: 'Enter a port from 1 to 65535.',
        unavailable: 'Plugin settings are unavailable right now.',
      },
      zh: {
        title: '本机代理端口',
        description: '每次对话都会告知模型本机代理地址；保存后从下一次请求开始生效。',
        current: '当前代理',
        save: '确定',
        saved: '已保存',
        failed: '保存失败，请重试。',
        invalid: '请输入 1–65535 的端口号。',
        unavailable: '暂时无法读取插件设置。',
      },
    }

    const CSS = `
.lpn-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 8px;
  padding: 16px 0;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
}
.lpn-text {
  flex: 1 1 220px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.lpn-title {
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
  color: var(--dsw-alias-label-primary);
}
.lpn-desc,
.lpn-current {
  font-size: 12px;
  font-weight: 400;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.lpn-current {
  font-variant-numeric: tabular-nums;
}
.lpn-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin: 0 0 0 auto;
}
.lpn-input {
  box-sizing: border-box;
  width: 104px;
  height: 32px;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 14px;
  line-height: 22px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.lpn-input:focus {
  outline: none;
  border-color: var(--dsw-alias-brand-primary);
}
.lpn-input:disabled {
  opacity: 0.6;
  cursor: default;
}
.lpn-button {
  box-sizing: border-box;
  height: 32px;
  padding: 0 14px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 14px;
  line-height: 22px;
  cursor: pointer;
}
.lpn-button:hover:not(:disabled) {
  background: var(--dsw-alias-bg-layer-1);
}
.lpn-button:disabled {
  opacity: 0.4;
  cursor: default;
}
.lpn-button:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--dsw-alias-brand-primary);
}
.lpn-notice {
  font-size: 12px;
  line-height: 18px;
}
.lpn-ok {
  color: var(--dsw-alias-state-success-primary);
}
.lpn-err {
  color: var(--dsw-alias-state-error-primary);
}
@media (max-width: 640px) {
  .lpn-controls {
    width: 100%;
    margin-left: 0;
  }
}
`

    /**
     * Render the port preference row.
     * @param props - slot props: the injected form hook and save function plus `t`.
     * @returns the row element tree.
     */
    function LocalProxyPortRow({ useForm, savePort, t }) {
      const snapshot = useForm(value => value)
      const currentPort = snapshot?.value?.port
      const currentHost = snapshot?.value?.host ?? '127.0.0.1'
      const ready = snapshot?.status === 'ready' && snapshot?.writable !== false
      const [draft, setDraft] = React.useState(null)
      const [busy, setBusy] = React.useState(false)
      const [notice, setNotice] = React.useState(null)

      const shown = draft === null
        ? (currentPort === undefined ? '' : String(currentPort))
        : draft
      const trimmed = shown.trim()
      const parsed = Number(trimmed)
      const valid = /^\d+$/.test(trimmed) && parsed >= 1 && parsed <= 65535
      const dirty = valid && parsed !== currentPort
      const showInvalid = draft !== null && trimmed !== '' && !valid

      const submit = (event) => {
        if (event !== undefined) event.preventDefault()
        if (!ready || busy || !dirty) return
        setBusy(true)
        setNotice(null)
        Promise.resolve(savePort(parsed)).then((accepted) => {
          setBusy(false)
          if (accepted) {
            setDraft(null)
            setNotice('saved')
          } else {
            setNotice('failed')
          }
        }, () => {
          setBusy(false)
          setNotice('failed')
        })
      }

      const status = []
      if (notice !== null) {
        status.push(h('span', {
          key: 'notice',
          className: 'lpn-notice ' + (notice === 'saved' ? 'lpn-ok' : 'lpn-err'),
          role: 'status',
        }, t(notice)))
      }
      if (showInvalid) {
        status.push(h('span', { key: 'invalid', className: 'lpn-notice lpn-err', role: 'status' }, t('invalid')))
      }
      if (snapshot?.status !== 'loading' && !ready) {
        status.push(h('span', { key: 'unavailable', className: 'lpn-notice lpn-err' }, t('unavailable')))
      }

      return h(React.Fragment, null,
        h('style', { key: 'styles' }, CSS),
        h('div', { className: 'lpn-row' },
          h('div', { className: 'lpn-text' },
            h('div', { className: 'lpn-title' }, t('title')),
            h('div', { className: 'lpn-desc' }, t('description')),
            currentPort === undefined ? null : h('div', { className: 'lpn-current' },
              `${t('current')} · http://${currentHost}:${currentPort}`),
          ),
          h('form', { className: 'lpn-controls', onSubmit: submit },
            h('input', {
              className: 'lpn-input',
              type: 'text',
              inputMode: 'numeric',
              autoComplete: 'off',
              min: 1,
              max: 65535,
              value: shown,
              'aria-label': t('title'),
              disabled: busy || !ready,
              onChange: (event) => {
                setDraft(event.target.value)
                setNotice(null)
              },
            }),
            h('button', {
              className: 'lpn-button',
              type: 'submit',
              disabled: busy || !ready || !dirty,
            }, busy ? '…' : t('save')),
            ...status,
          ),
        ),
      )
    }

    return {
      inject: ['slots', 'locale', 'configForms'],
      apply(ctx) {
        const form = ctx.configForms.get(ENTRY_ID)
        ctx.effect(() => ctx.locale.register(NS, { en: messages.en, zh: messages.zh }), 'local-proxy: dictionaries')
        ctx.slots.inject('settings.general.item', () => ctx.slots.register({
          name: 'settings.general.item',
          id: ROW_ID,
          order: 25,
          locale: NS,
          inject: () => ({
            hooks: { form },
            savePort: (value) => form.set('port', value),
          }),
        }, LocalProxyPortRow))
      },
    }
  },
})
