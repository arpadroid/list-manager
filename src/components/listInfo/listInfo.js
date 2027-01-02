/**
 * @typedef {import('@arpadroid/resources').ListResource} ListResource
 * @typedef {import('@arpadroid/resources').ListFilter} ListFilter
 * @typedef {import('./listInfo.types.js').ListInfoConfigType} ListInfoConfigType
 */
import { ArpaElement } from '@arpadroid/ui';
import ListManager from '../listManager/listManager.js';
import { mergeObjects, defineCustomElement } from '@arpadroid/tools';
const html = String.raw;
class ListInfo extends ArpaElement {
    /** @type {ListInfoConfigType} */
    _config = this._config;

    /** @returns {ListInfoConfigType} */
    getDefaultConfig() {
        this.i18nKey = 'list-manager';
        /** @type {ListInfoConfigType} */
        const conf = {
            className: 'listInfo',
            hasPrevNext: true,
            hasRefresh: true,
            hasClearFilters: true,
            fastRender: true,
            txtClearFilters: this.i18nText('txtClearFilters'),
            txtNoResults: this.i18nText('txtNoResults'),
            txtResults: this.i18nText('txtResults'),
            txtNextPage: this.i18nText('txtNextPage'),
            txtPrevPage: this.i18nText('txtPrevPage'),
            txtRefresh: this.i18nText('txtRefresh')
        };
        return mergeObjects(super.getDefaultConfig(), conf);
    }

    async $initializeProperties() {
        await super.$initializeProperties();
        /** @type {ListManager | null} */
        this.list = ListManager.getList(this);
        /** @type {ListResource | undefined} */
        this.listResource = this.list?.listResource;
        this.listResource?.on('items', () => this.reRender());
        /** @type {ListFilter | undefined} */
        this.searchFilter = this.listResource?.getSearchFilter();
        return true;
    }

    hasPrevNext() {
        if (!this.getProp('hasPrevNext')) return false;
        if ((this.listResource?.getTotalPages() || 0) <= 1) return false;
        return true;
    }

    getQuery() {
        return String(this.searchFilter?.getValue() || '');
    }

    canClearFilters() {
        return Boolean(this.getProp('hasClearFilters') && this.listResource?.canClearFilters());
    }

    hasSearchResults() {
        return this.listResource?.hasResults() || false;
    }

    canRenderAllResultsText() {
        const { showResultsText } = this.list?.getConfig() ?? {};
        const range = this.listResource?.getItemRange() ?? [];
        return !this.getQuery() && showResultsText && range[0] && range[1];
    }

    async $preRender() {
        await this.list?.promise;
        return true;
    }

    $renderTemplate() {
        const resultTotal = this.listResource?.getTotalItems();
        const [firstItem, lastItem] = this.listResource?.getItemRange() ?? [];
        return html`
            <arpa-node
                name="noResultsText"
                tag="i18n-text"
                key="${this.i18nKey}.txtNoResults"
                class="listInfo__text"
                can-render="getQuery() && !hasSearchResults()"
            >
                <i18n-replace token="result">
                    <strong>{getQuery()}</strong>
                </i18n-replace>
            </arpa-node>

            <arpa-node
                name="resultsText"
                tag="i18n-text"
                key="${this.i18nKey}.txtSearchResults"
                class="listInfo__text"
                can-render="getQuery() && hasSearchResults()"
            >
                <i18n-replace token="resultCount"
                    ><span class="listInfo__text--emphasis">${resultTotal}</span>
                </i18n-replace>
                <i18n-replace token="result" class="listInfo__text--emphasis"
                    ><span class="listInfo__text--emphasis">{getQuery()}</span></i18n-replace
                >
            </arpa-node>

            <arpa-node name="allResultsText" tag="span" class="text" can-render="canRenderAllResultsText()">
                <span class="listInfo__text--short"> ${firstItem} - ${lastItem} / ${resultTotal}</span>
                <i18n-text key="${this.i18nKey}.txtAllResults" class="listInfo__text--verbose">
                    <i18n-replace token="resultCount">
                        <strong>${resultTotal}</strong>
                    </i18n-replace>
                    <i18n-replace token="pageCount">
                        <strong>${firstItem} - ${lastItem}</strong>
                    </i18n-replace>
                </i18n-text>
            </arpa-node>

            <arpa-node name="buttons">
                <arpa-node
                    tag="icon-button"
                    name="clearFiltersButton"
                    class="listInfo__clearFilters"
                    icon="block"
                    can-render="canClearFilters()"
                    tooltip="{txtClearFilters}"
                    tooltip-position="bottom-right"
                    on-click="{handleClearFilters}"
                ></arpa-node>

                <arpa-node
                    tag="icon-button"
                    name="refreshButton"
                    class="listInfo__refresh"
                    icon="refresh"
                    can-render="hasRefresh"
                    tooltip="{txtRefresh}"
                    tooltip-position="bottom-right"
                    on-click="{handleRefresh}"
                ></arpa-node>

                <arpa-node
                    tag="icon-button"
                    name="previousButton"
                    class="listInfo__previous"
                    icon="skip_previous"
                    can-render="hasPrevNext()"
                    tooltip="{txtPrevPage}"
                    tooltip-position="bottom-right"
                    on-click="{handlePreviousPage}"
                ></arpa-node>

                <arpa-node
                    tag="icon-button"
                    name="nextButton"
                    class="listInfo__next"
                    icon="skip_next"
                    can-render="hasPrevNext()"
                    tooltip="{txtNextPage}"
                    tooltip-position="bottom-right"
                    on-click="{handleNextPage}"
                ></arpa-node>
            </arpa-node>
        `;
    }

    handlePreviousPage = () => this.listResource?.previousPage();

    handleNextPage = () => this.listResource?.nextPage();

    handleRefresh = () => this.listResource?.refresh();

    handleClearFilters = () => this.listResource?.clearFilters(true);
}

defineCustomElement('list-info', ListInfo);

export default ListInfo;
