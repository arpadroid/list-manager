/**
 * @typedef {import('./listControls.types').ListControlsConfigType} ListControlsConfigType
 * @typedef {import('../listManager/listManager').default} ListManager
 * @typedef {import('../listSearch/listSearch').default} ListSearch
 * @typedef {import('../listViews/listViews').default} ListViews
 * @typedef {import('@arpadroid/ui').ArpaNode} ArpaNode
 * @typedef {import('@arpadroid/resources').ListResource} ListResource
 */
import { ArpaElement, getArpaElementMatch } from '@arpadroid/ui';
import { mergeObjects, attrString, ucFirst, camelToDashed, defineCustomElement, $map } from '@arpadroid/tools';

const html = String.raw;
class ListControls extends ArpaElement {
    /** @type {ListControlsConfigType} */
    _config = this._config;

    /**
     * Returns the list component.
     * @returns {ListManager | null}
     */
    getList() {
        return /** @type {ListManager | null} */ (
            getArpaElementMatch(
                this,
                el => el.tagName.toLowerCase() === 'arpa-list' || el.classList.contains('arpaList')
            )
        );
    }

    /**
     * Initializes the properties.
     * @returns {Promise<boolean>}
     */
    async $initializeProperties() {
        this.list = this.getList();
        /** @type {ListResource | undefined} */
        this.listResource = this.list?.listResource;
        await super.$initializeProperties();
        return true;
    }

    /**
     * Returns the default config.
     * @returns {ListControlsConfigType}
     */
    getDefaultConfig() {
        const config = {
            className: 'listControls'
        };
        return mergeObjects(super.getDefaultConfig(), config);
    }

    /**
     * Checks if the control exists.
     * @param {string} control
     * @returns {boolean}
     */
    hasControl(control) {
        return Boolean(this.getControls()?.includes(control));
    }

    /**
     * Returns the controls.
     * @returns {string[]}
     */
    getControls() {
        return /** @type {string[]} */ (this.getArrayProp('controls') || []);
    }

    /**
     * Returns the control element given its name.
     * @param {string} control
     * @returns {HTMLElement | null}
     */
    getControl(control) {
        return /** @type {HTMLElement | null} */ (
            this.nodes?.[control] || this.querySelector(`gallery-${camelToDashed(control)}`)
        );
    }

    /**
     * Determines whether the control should be rendered.
     * @param {{ name: string , arpaNode: ArpaNode}} param
     * @returns {Promise<boolean>}
     */
    async shouldRenderControl({ name }) {
        const totalItems = this.listResource?.getTotalItems() || 0;
        return !['play', 'previous', 'next', 'input'].includes(name) || totalItems > 1;
    }

    $renderTemplate() {
        const controls = this.list?.getControls() || this.getArrayProp('controls');
        const content = $map(controls || [], control => {
            const fnName = /** @type {keyof ListControls} */ (`render${ucFirst(control)}`);
            /** @type {(() => string) | unknown} */
            const fn = this[fnName];
            if (typeof fn === 'function') {
                return fn.call(this);
            }
            const tagName = `gallery-${camelToDashed(control)}`;
            return html`<arpa-node name="${control}" tag="${tagName}" defer="shouldRenderControl"> </arpa-node>`;
        });
        return content;
    }

    /**
     * Renders the sort component.
     * @param {ListManager | null} list
     * @returns {string}
     */
    renderSort(list = this.getList()) {
        return html`<list-sort
            ${attrString({
                'lbl-sort-asc': list?.getProp('lbl-sort-asc'),
                'lbl-sort-desc': list?.getProp('lbl-sort-desc'),
                'lbl-no-selection': list?.getProp('lbl-no-selection'),
                'lbl-sorted-by': list?.getProp('lbl-sorted-by')
            })}
        ></list-sort>`;
    }

    renderBatchOperations() {
        return html`<batch-operations></batch-operations>`;
    }

    renderViews() {
        return html`<list-views></list-views>`;
    }

    renderSearch() {
        return html`<list-search></list-search>`;
    }

    renderFilters() {
        return html`<list-filters></list-filters>`;
    }

    async $onConnected() {
        await super.$onConnected();
        /** @type {ListSearch | null} */
        this.search = this.querySelector('list-search');
        /** @type {ListViews | null} */
        this.views = this.querySelector('list-views');
        this.batchOperations = this.querySelector('batch-operations');
        return true;
    }
}

defineCustomElement('list-controls', ListControls);

export default ListControls;
