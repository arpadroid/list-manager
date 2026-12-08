/**
 * @typedef {import('@arpadroid/forms').FormComponent} FormComponent
 * @typedef {import('@arpadroid/forms').SelectCombo} SelectCombo
 * @typedef {import('@arpadroid/resources').ListResource} ListResource
 * @typedef {import('@arpadroid/navigation').IconMenu} IconMenu
 * @typedef {import('../listManager/listManager.js').default} ListManager
 * @typedef {import('@arpadroid/messages').InfoMessage} InfoMessage
 */
import { ArpaElement, getArpaElementMatch } from '@arpadroid/ui';
import { defineCustomElement } from '@arpadroid/tools';

const html = String.raw;
class BatchOperations extends ArpaElement {
    $preInitialize() {
        this.i18nKey = 'list-manager.batchOperations';
        this.list = /** @type {ListManager | null} */ (
            getArpaElementMatch(this, el => el.classList.contains('arpaList'))
        );
        /** @type {ListResource | undefined} */
        this.resource = this.list?.listResource;
    }

    getDefaultConfig() {
        return super.getDefaultConfig({
            className: 'batchOperations',
            icon: 'select',
            actions: this.list?._config?.actions,
            tooltip: this.getText('txtNoItemsSelected'),
            title: this.getText('txtBatchOperations'),
            txtSelectAction: this.getText('txtSelectAction'),
            txtShowAllItems: this.getText('txtShowAllItems'),
            txtFilterDeselected: this.getText('txtFilterDeselected'),
            txtFilterSelected: this.getText('txtFilterSelected')
        });
    }

    async $initializeProperties() {
        await super.$initializeProperties();
        this.resource?.on('selection_change', () => {
            if (['selected', 'deselected'].includes(String(this.selectionFilter?.getValue()))) {
                setTimeout(() => {
                    this.updateItems();
                }, 100);
            }
            this.update();
        });

        this.setupSelectionFilter();
        return true;
    }

    setupSelectionFilter() {
        this.selectionFilter = this.resource?.addFilter('selectionFilter', {
            isRequestFilter: true,
            defaultValue: 'all',
            allowClear: true,
            filter: (item, value) => {
                if (value === 'all') return true;
                const isSelected = this.resource?.isSelected(item);
                return Boolean(value === 'selected' ? isSelected : !isSelected);
            }
        });

        this.selectionFilter?.on('change', value => {
            if (!value) return;
            const field = this.form?.getField('selectionFilter');
            field?.setValue(value);
        });
    }

    ////////////////
    // #region Get
    ////////////////

    getIcon() {
        return this.resource?.hasSelections() ? this.getSelectedIcon() : 'filter_none';
    }

    getSelectedIcon() {
        const count = Number(this.resource?.getSelectedCount());
        if (count > 9) return 'filter_9_plus';
        return 'filter_' + String(count);
    }

    getTooltip() {
        const count = String(this?.resource?.getSelectedCount() || '');
        return count ? this.i18nText('txtItemsSelected', { count }) : this.i18nText('txtNoItemsSelected');
    }

    getInfoNode() {
        if (this.infoNode?.isConnected) {
            return this.infoNode;
        }
        this.infoNode = this.querySelector('.batchOperations__infoMessage');
        return this.infoNode;
    }

    // #endregion

    ///////////////////
    // #region Render
    //////////////////

    $renderTemplate() {
        const formId = this.list?.id + '-batchOperationsForm';
        return html`<icon-menu
            icon="{icon}"
            menu-position="bottom-right"
            class="batchOperations__nav"
            nav-class="batchOperations__combo"
            tooltip="{title}"
            tooltip-position="bottom-right"
        >
            <arpa-zone name="nav">
                <arpa-form
                    id="${formId}"
                    title="{title}"
                    class="batchOperations__form"
                    variant="compact"
                    has-submit="false"
                >
                    <info-message id="info-message" class="batchOperations__infoMessage">
                        ${this.getTooltip()}
                    </info-message>

                    <checkbox-field id="toggleAll" value="select-all" icon="select_all" $on-change="{toggleAll}">
                        ${this.i18n('txtSelectAll')}
                    </checkbox-field>

                    <select-combo
                        id="selectionFilter"
                        placeholder="Filter selection"
                        icon="filter_alt"
                        value="${this.selectionFilter?.getValue()}"
                        $on-change="{onSelectionFilterChange}"
                    >
                        <select-option value="all">{txtShowAllItems}</select-option>
                        <select-option value="selected">{txtFilterSelected}</select-option>
                        <select-option value="deselected">{txtFilterDeselected}</select-option>
                    </select-combo>

                    <select-combo
                        id="actions"
                        placeholder="{txtSelectAction}"
                        icon="layers"
                        option-component="batch-operation"
                        options-zone="batchOperations"
                        $on-change="{onActionChange}"
                    ></select-combo>
                </arpa-form>
            </arpa-zone>
        </icon-menu>`;
    }

    // #endregion

    //////////////////////
    // #region Lifecycle
    /////////////////////

    async $initializeNodes() {
        await super.$initializeNodes();
        this.menu = /** @type {IconMenu} */ (this.querySelector('.batchOperations__nav'));
        await this.menu.onRendered();
        this.form = /** @type {FormComponent} */ (this.menu?.querySelector('arpa-form'));
        this.messages = this.form?.querySelector('arpa-messages');
        this.actionsField = /** @type {SelectCombo} */ (this.form?.getField('actions'));
        return true;
    }

    /** @param {boolean} checked */
    toggleAll(checked) {
        this.resource?.setSelections(checked);
    }

    /** @param {'all'|'selected'|'deselected'} value */
    async onSelectionFilterChange(value) {
        this.selectionFilter?.update(value);
    }

    // #endregion

    //////////////////////
    // #region Update
    /////////////////////

    async update() {
        await this.promise;
        this.updateMenu();
        this.updateDisabledState();
        this.updateMessage();
    }

    updateMenu() {
        this.menu?.setProp('tooltip', this.getTooltip());
        this.menu?.setProp('icon', this.getIcon());
    }

    updateItems() {
        const items = this.resource?._getItems() || [];
        this.resource?.signal('items', items, {
            hasItemsTransition: false,
            useBatcher: false
        });
    }

    updateDisabledState() {
        const items = this.resource?.getSelectedItems();
        if (items.length) {
            this.actionsField?.enable();
        } else {
            this.actionsField?.disable();
        }
    }

    async updateMessage() {
        const msgNode = /** @type {InfoMessage} */ (
            this.form?.querySelector('.batchOperations__infoMessage .listItem__content')
        );
        const tooltip = this.getTooltip();
        msgNode?.setContent(tooltip);
    }

    /**
     * @param {string} value
     */
    onActionChange(value) {
        this.list?.signal?.('batchOperation', { value, items: this.resource?.getSelectedItems() });
        this.menu?.close();
    }

    // #endregion
}

defineCustomElement('batch-operations', BatchOperations);

export default BatchOperations;
