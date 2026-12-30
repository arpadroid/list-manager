/**
 * @typedef {import('@arpadroid/resources').ListResource} ListResource
 * @typedef {import('@arpadroid/resources').ListFilter} ListFilter
 * @typedef {import('@arpadroid/services').Router} Router
 * @typedef {import('./listSort.types.js').ListSortConfigType} ListSortConfigType
 * @typedef {import('@arpadroid/navigation').IconMenu} IconMenu
 * @typedef {import('@arpadroid/navigation').NavLink} NavLink
 */

import { mapHTML, defineCustomElement, mergeObjects } from '@arpadroid/tools';
import { ArpaElement } from '@arpadroid/ui';
import ListManager from '../listManager/listManager.js';

const html = String.raw;
class ListSort extends ArpaElement {
    /** @type {ListSortConfigType} */
    _config = this._config;

    /** @returns {ListSortConfigType} */
    getDefaultConfig() {
        this.i18nKey = 'list-manager.listSort';
        /** @type {ListSortConfigType} */
        const config = {
            className: 'listSort',
            iconAsc: 'keyboard_double_arrow_up',
            iconDesc: 'keyboard_double_arrow_down',
            iconSort: 'sort',
            paramAsc: 'asc',
            paramDesc: 'desc',
            sortDirection: 'asc'
        };
        return mergeObjects(super.getDefaultConfig(), config);
    }

    async $initializeProperties() {
        /** @type {ListManager | null} */
        this.list = ListManager.getList(this);

        /** @type {Router | undefined} */
        this.router = this.list?.getRouter();

        /** @type {ListResource | undefined} */
        this.listResource = this.list?.listResource;

        /** @type {ListFilter | undefined} */
        this.sortDirFilter = this.listResource?.getSortDirFilter();
        this.sortDirFilter?.on('change', dir => this.updateSortLink(dir));

        /** @type {ListFilter | undefined} */
        this.sortFilter = this.listResource?.getSortFilter();
        this.sortFilter?.on('change', val => this.updateSortByMenu(val));

        return true;
    }

    getSortDir() {
        return this.listResource?.getSortDirection() || this.getProp('sortDirection') || 'asc';
    }

    getSortDirIcon(dir = this.getSortDir()) {
        return dir === 'asc' ? this.getProp('iconAsc') : this.getProp('iconDesc');
    }

    getSortDirTooltip(dir = this.getSortDir()) {
        return this.i18nText(dir === 'asc' ? 'lblSortAsc' : 'lblSortDesc');
    }

    $renderTemplate() {
        const sortDir = this.listResource?.getSortDirection() === 'asc' ? 'desc' : 'asc';
        return html`
            <arpa-node
                name="sortByMenu"
                tag="icon-menu"
                icon="sort_by_alpha"
                tooltip="${this.i18nText('lblSortBy')}"
                zone-name="sort-options"
                menu-position="bottom-right"
                tooltip-position="bottom-right"
                filter-resource-id="${this.listResource?.id}"
                filter-id="${this.list?.getParamName('sortBy')}"
                use-router
            >
                ${mapHTML(
                    this.list?.getSortOptions() || [],
                    ({ value = '', icon = '', label = '' }) =>
                        html`<nav-link link="${value}" icon-left="${icon}" label="${label}"></nav-link>`
                )}
            </arpa-node>
            <arpa-node
                tag="arpa-link"
                name="sortLink"
                class="sortDirButton iconButton__button tooltip__handler"
                param-name="${this.list?.getParamName('sortDir')}"
                param-value="${sortDir}"
                param-clear="${this.list?.getParamName('page')}"
                icon="{getSortDirIcon()}"
                label="{lblSortOrder}"
                tooltip="{getSortDirTooltip()}"
                tooltip-position="bottom-right"
                use-router
            >
            </arpa-node>
        `;
    }

    async $initializeNodes() {
        await super.$initializeNodes();
        await this.waitForArpaNodes();
        this.sortByMenu = /** @type {IconMenu | null} */ (this.nodes.sortByMenu);
        await this.sortByMenu?.onRendered?.();
        this.sortNav = this.sortByMenu?.navigation;
        this.sortNav?.onRendered?.({ patient: true }).then(() => {
            const paramValue = this.sortNav?.querySelector('[default]')?.getAttribute('param-value');
            if (paramValue) {
                this.sortFilter?.setDefaultValue(paramValue);
                setTimeout(() => this.updateSortByMenu(String(this.sortFilter?.getValue())));
            }
        });
        return true;
    }

    /** @param {string} value */
    updateSortByMenu(value = String(this.sortFilter?.getValue())) {
        const item = /** @type {NavLink} */ (this.sortNav?.querySelector(`[param-value="${value}"]`));
        if (!item) return;
        const icon = item.getProp('icon') || item.getProp('icon-right');
        this.sortByMenu?.setProp('icon', icon);
        this.sortByMenu?.setProp(
            'tooltip',
            html`<span>${this.i18n('lblSortedBy')}</span> <strong>${item.getLabelText()}</strong>`
        );
    }

    /** @param {string} sortDir */
    async updateSortLink(sortDir = this.getSortDir()) {
        await this.onRendered({ patient: true });
        const sortLink = /** @type {NavLink | null} */ (this.nodes.sortLink);
        sortLink?.setProp('icon', this.getSortDirIcon(sortDir));
        sortLink?.setAttribute('param-value', sortDir === 'asc' ? 'desc' : 'asc');
        sortLink?.setProp('tooltip', this.getSortDirTooltip(sortDir));
    }
}
defineCustomElement('list-sort', ListSort);

export default ListSort;
