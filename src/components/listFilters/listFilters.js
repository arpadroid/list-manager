/**
 * @typedef {import('../listManager/listManager.js').default} ListManager
 * @typedef {import('./listFilters.types.js').ListFiltersConfigType} ListFiltersConfigType
 * @typedef {import('@arpadroid/resources').ListFilter} ListFilter
 * @typedef {import('@arpadroid/resources').ListResource} ListResource
 * @typedef {import('@arpadroid/forms').FormComponent} FormComponent
 * @typedef {import('@arpadroid/forms').SelectCombo} SelectCombo
 * @typedef {import('@arpadroid/forms').NumberField} NumberField
 * @typedef {import('@arpadroid/navigation').IconMenu} IconMenu
 */
import { mergeObjects, $map, defineCustomElement } from '@arpadroid/tools';
import { ArpaElement, getArpaElementMatch } from '@arpadroid/ui';

const html = String.raw;
class ListFilters extends ArpaElement {
    /** @type {ListFiltersConfigType} */
    _config = this._config;

    getDefaultConfig() {
        /** @type {ListFiltersConfigType} */
        const conf = {
            className: 'listFilters',
            icon: 'filter_alt',
            perPageOptions: [5, 10, 25, 50, 100, 200],
            btnLabel: 'Filters'
        };
        return mergeObjects(super.getDefaultConfig(), conf);
    }

    async $initializeProperties() {
        await super.$initializeProperties();
        this.list = /** @type {ListManager | null} */ (
            getArpaElementMatch(this, el => el.classList.contains('arpaList') || el.classList.contains('gallery'))
        );
        /** @type {import('@arpadroid/services').Router | undefined} */
        this.router = this.list?.getRouter();
        /** @type {ListResource | undefined} */
        this.listResource = this.list?.listResource;
        /** @type {ListFilter | undefined} */
        this.pageFilter = this.listResource?.pageFilter;
        /** @type {ListFilter | undefined} */
        this.perPageFilter = this.listResource?.perPageFilter;
        return true;
    }

    getPerPageOptions() {
        const listOptions = this.list?.getArrayProp('perPageOptions');
        return (listOptions?.length && listOptions) || this.getArrayProp('perPageOptions');
    }

    getLabel() {
        return this.getProp('btnLabel') || this.getProp('label') || 'Filters';
    }

    getPage() {
        return this.pageFilter?.getValue() || this.getProp('page') || 1;
    }

    getSelectedPerPage() {
        return this.perPageFilter?.getValue() || this.getProp('perPage') || 5;
    }

    $renderTemplate() {
        return html`<icon-menu
            icon="{icon}"
            tooltip="{getLabel()}"
            tooltip-position="bottom"
            menu-position="bottom-right"
            button-aria="{getLabel()}"
            nav-class="listFilters__nav"
        >
            <arpa-zone name="nav">
                <div class="listFilters__content" zone="list-filters">
                    <arpa-node
                        tag="arpa-form"
                        name="listFiltersForm"
                        variant="compact"
                        id="${this.list?.getProp('id')}-filters-form"
                        has-submit="false"
                        class="listFilters__form"
                        $on-submit="{onSubmit}"
                    >
                        <group-field
                            class="listFilters__pagination"
                            icon="auto_stories"
                            id="pagination-filters"
                            label="Pagination"
                        >
                            <select-combo
                                id="perPage"
                                label="Per page"
                                value="{getSelectedPerPage()}"
                                variant="small"
                                $on-change="{onPerPageChange}"
                            >
                                ${$map(
                                    this.getPerPageOptions(),
                                    value => html`<select-option label="${value}" value="${value}"></select-option>`
                                )}
                            </select-combo>
                            <number-field
                                icon=""
                                id="page"
                                label="Page"
                                min="1"
                                value="${this.pageFilter?.getValue() || ''}"
                                variant="small"
                            ></number-field>
                        </group-field>
                    </arpa-node>
                </div>
            </arpa-zone>
        </icon-menu>`;
    }

    async $initializeNodes() {
        await super.$initializeNodes();
        this.menuNode = /** @type {IconMenu} */ (this.querySelector('icon-menu'));
        await this.menuNode?.onRendered();
        this.form = /** @type {FormComponent} */ (this.querySelector('arpa-form'));
        this.pageField = /** @type {NumberField} */ (this.form?.getField('page'));
        return true;
    }

    /**
     * Handles per page change.
     * @param {string} value
     * @param {SelectCombo} field
     * @param {Event} event
     */
    onPerPageChange(value, field, event) {
        this.form?.submitForm(event);
    }

    /**
     * Called when the form is submitted.
     * @param {Record<string, any>} payload
     * @returns {boolean}
     */
    onSubmit(payload = {}) {
        if (payload.perPage != this.perPageFilter?.getValue()) {
            payload.page = 1;
            this.pageField?.setValue(1);
        }
        this.listResource?.updateFilters(payload);
        return false;
    }
}

defineCustomElement('list-filters', ListFilters);

export default ListFilters;
