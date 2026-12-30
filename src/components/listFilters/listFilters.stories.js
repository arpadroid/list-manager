/**
 * @typedef {import('@arpadroid/forms').FormComponent} FormComponent
 * @typedef {import('@arpadroid/forms').NumberField} NumberField
 * @typedef {import('@arpadroid/forms').SelectCombo} SelectCombo
 * @typedef {import('../listManager/listManager.types.js').ListManagerConfigType} ListManagerConfigType
 * @typedef {import('@storybook/web-components-vite').Meta<ListManagerConfigType>} Meta
 * @typedef {import('@storybook/web-components-vite').StoryObj<ListManagerConfigType>} Story
 * @typedef {import('@arpadroid/forms').TagField} TagField
 */
import { within, userEvent, expect, waitFor } from 'storybook/test';
import { testParams } from '@arpadroid/module/storybook/helper';
import { playSetup } from '../listManager/stories/listManager.stories.util.js';
import { $attr } from '@arpadroid/tools';
import { Static as ListStory } from '../listManager/stories/listManager.stories.js';

const html = String.raw;

/** @type {Meta} */
const ListFiltersStory = {
    ...ListStory,
    component: 'list-manager',
    title: 'List Manager/Controls/Filters',
    parameters: {
        layout: 'flexColumn'
    },
    args: {
        id: 'list-filters-list',
        controls: ['filters'],
        title: 'List Filters',
        itemsPerPage: 5,
        hasResource: true
    },
    render: args => {
        return html`
            <list-manager ${$attr(args)}>
                <!-- Defining the list item template. -->
                <template template-type="list-item" template-mode="append" truncate-lines="2" image="{portraitURL}">
                    <arpa-zone name="tags">
                        <tag-item icon="calendar_month">{date}</tag-item>
                        <tag-item icon="palette">{movement}</tag-item>
                    </arpa-zone>
                    <arpa-zone name="nav">
                        <nav-link link="javascript:void(0)" icon-right="visibility"> View </nav-link>
                        <nav-link link="javascript:void(0)" icon-right="edit"> Edit </nav-link>
                    </arpa-zone>
                    <arpa-zone name="content">{legacy}</arpa-zone>
                </template>
            </list-manager>
        `;
    }
};

/** @type {Story} */
export const Render = {
    args: ListFiltersStory.args
};

/** @type {Story} */
export const Test = {
    parameters: testParams,
    args: {
        id: 'test-filters'
    },
    play: async ({ canvasElement, step }) => {
        const setup = await playSetup(canvasElement);
        const { canvas, listNode } = setup;
        const filtersBtn = await waitFor(() => canvas.getByRole('button', { name: /Filters/i }));
        const filtersNode = filtersBtn.closest('icon-menu');
        await filtersNode.onRendered();
        const filtersCombo = filtersNode.navigation;
        const combo = within(filtersCombo);
        /** @type {FormComponent | null} */
        let filtersForm;
        const form = filtersCombo.querySelector('arpa-form');

        await step('Renders the filters menu control', async () => {
            await waitFor(() => {
                filtersForm = filtersCombo.querySelector('arpa-form');
                filtersForm?._config && (filtersForm._config.debounce = 0);
                expect(filtersBtn).toBeInTheDocument();
                expect(filtersForm).toBeInTheDocument();
            });
        });

        await step('Clicks on filters menu and opens the filters panel', async () => {
            await userEvent.click(filtersBtn);
            await waitFor(() => {
                expect(filtersCombo).toBeVisible();
            });
        });

        await step('Renders the filters panel with the pagination controls', async () => {
            await waitFor(() => {
                const pagination = combo.getByText(/Pagination/i);
                expect(pagination).toBeInTheDocument();
                const perPageInput = combo.getByLabelText(/Per page/i);
                const pageInput = form.getField('page').input;
                expect(perPageInput).toBeInTheDocument();
                expect(pageInput).toBeInTheDocument();
            });
        });

        await step('Changes the page, submits the form and verifies the page change', async () => {
            await waitFor(() => {
                expect(form.getField('page')).toBeInTheDocument();
                expect(form.getField('page').input).toBeInTheDocument();
            });
            const pageInput = form.getField('page').input;
            const pageField = /** @type {NumberField} */ (pageInput.closest('number-field'));
            pageField?.setValue(2);
            await userEvent.click(pageInput, { delay: 20 });
            await userEvent.keyboard('{Enter}', { delay: 20 });
            await waitFor(() => {
                expect(setup.listResource?.getPage()).toEqual(2);
                const currPage = canvas.getByLabelText('Current page');
                expect(currPage).toHaveAttribute('value', '2');
            });
        });

        await step('Changes the per page, submits the form and verifies the per page change', async () => {
            const perPageInput = combo.getByLabelText(/Per page/i);
            const perPageField = /** @type {SelectCombo} */ (perPageInput.closest('select-combo'));
            await userEvent.click(perPageInput);
            await waitFor(() => {
                expect(perPageField.getValue()).toEqual('5');
                expect(listNode?.getItemNodes()).toHaveLength(5);
            });

            const option5 = canvas?.getByText('10').closest('button');
            await userEvent.click(option5);
            await waitFor(() => {
                expect(setup.listResource?.getPerPage()).toEqual(10);
                expect(canvasElement.querySelectorAll('list-manager-item')).toHaveLength(10);
            });
        });
    }
};

/** @type {Story} */
export const CustomFilter = {
    parameters: testParams,
    args: {
        id: 'custom-filter'
    },
    render: args => html`
        <list-manager ${$attr(args)}>
            <!-- Defining the list item template. -->
            <template template-type="list-item" template-mode="append" truncate-lines="2" image="{portraitURL}">
                <arpa-zone name="tags">
                    <tag-item icon="calendar_month">{date}</tag-item>
                    <tag-item icon="palette">{movement}</tag-item>
                </arpa-zone>
                <arpa-zone name="nav">
                    <nav-link link="javascript:void(0)" icon-right="visibility"> View </nav-link>
                    <nav-link link="javascript:void(0)" icon-right="edit"> Edit </nav-link>
                </arpa-zone>
                <arpa-zone name="content">{legacy}</arpa-zone>
            </template>

            <!-- Adding a custom filter field to the filters panel form. -->
            <arpa-zone name="listFiltersForm" prepend-content>
                <group-field id="filters-group" label="Filters" icon="filter_alt">
                    <tag-field id="tags-filter" label="Tags"></tag-field>
                </group-field>
            </arpa-zone>
        </list-manager>

        <!-- Configuring a custom filter -->
        <script type="module">
            // Select the list element.
            const list = document.getElementById('${args.id}');

            // Register a new filter in the list resource
            const tagsFilter = list.listResource.addFilter('tags-filter', {
                // A filter mapped to the request, which affects the number of items returned.
                isRequestFilter: true,
                // A callback to filter items statically (not an API call).
                filter: (payload, value) => {
                    if (!value?.length) return true;
                    return payload.style.some(item => value?.includes(item));
                }
            });

            // Wait for all list elements to render.
            await list.onRendered({ patient: true });

            // Select the tags field defined in the form.
            const filtersForm = list.querySelector('list-filters arpa-form');
            const tagsField = filtersForm.getField('tags-filter');

            // Collects all tags from the payload items and builds an options list fot the tags filter field.
            const items = list.listResource.getItems();
            const allTags = new Set(items.reduce((acc, item) => acc.concat(item.style), []).sort());
            const options = Array.from(allTags).map(tag => ({ value: tag, label: tag }));
            tagsField.setOptions(options);

            // Updates filter on change
            tagsField.on('change', value => tagsFilter.update(value));
        </script>
    `,
    play: async ({ canvasElement, step }) => {
        const setup = await playSetup(canvasElement);
        const { canvas, listNode } = setup;
        await listNode?.onRendered({ patient: true });
        const filtersBtn = canvas.getByRole('button', { name: /Filters/i });
        const filtersNode = filtersBtn.closest('icon-menu');

        const filtersForm = /** @type {FormComponent} */ (filtersNode.querySelector('arpa-form'));
        filtersForm?._config && (filtersForm._config.debounce = 0);
        await filtersForm.onRendered({ patient: true });
        const delay = 0;

        await step('Renders the filters menu control', async () => {
            await waitFor(() => {
                expect(filtersBtn).toBeInTheDocument();
                expect(filtersForm).toBeInTheDocument();
            });
        });

        await step('Clicks on filters menu and opens the filters panel', async () => {
            await userEvent.click(filtersBtn, { delay });
            await waitFor(() => {
                expect(filtersNode).toBeVisible();
            });
        });

        await step('Opens the tags filter types something and expects no results to be found.', async () => {
            const tagsField = /** @type {TagField} */ (filtersForm.getField('tags-filter'));
            const input = /** @type {HTMLInputElement} */ (tagsField.querySelector('input'));

            expect(tagsField).toBeInTheDocument();
            expect(input).toBeInTheDocument();
            await userEvent.type(input, 'Something', { delay });
            const combo = within(tagsField).getByRole('listbox');

            expect(combo).toBeInTheDocument();
            await waitFor(() => {
                expect(within(combo).getByText('No results')).toBeVisible();
            });
        });

        await step('Clears the input and expects all results to be shown again', async () => {
            const tagsField = /** @type {TagField} */ (filtersForm.getField('tags-filter'));
            const input = /** @type {HTMLInputElement} */ (tagsField.querySelector('input'));
            const combo = within(tagsField).getByRole('listbox');

            await userEvent.clear(input);
            await waitFor(() => {
                expect(within(combo).getByText('Abstract')).toBeVisible();
            });
        });

        await step('Selects tags and verifies results', async () => {
            const tagsField = /** @type {TagField} */ (filtersForm.getField('tags-filter'));
            const combo = within(tagsField).getByRole('listbox');
            await userEvent.click(within(combo).getByText('Abstract'), { delay });
            const tagList = /** @type {HTMLElement} */ (tagsField.querySelector('tag-list'));
            const abstractTag = within(tagList).getByText('Abstract');
            expect(abstractTag).toBeInTheDocument();

            await waitFor(() => {
                expect(listNode?.querySelectorAll('list-manager-item').length).toBe(1);
                expect(canvas.getByText('Wassily Kandinsky')).toBeInTheDocument();
            });

            await userEvent.click(within(combo).getByText('Baroque'), { delay });
            const baroqueTag = within(combo).getByText('Baroque');
            expect(baroqueTag).toBeInTheDocument();
            await waitFor(() => {
                expect(listNode?.querySelectorAll('list-manager-item').length).toBe(4);
                expect(canvas.getByText('Caravaggio')).toBeInTheDocument();
                expect(canvas.getByText('Wassily Kandinsky')).toBeInTheDocument();
                expect(canvasElement.querySelector('arpa-pager')).toBeEmptyDOMElement();
            });

            await userEvent.click(within(combo).getByText('Impressionism'), { delay });
            const impressionismTag = within(combo).getByText('Impressionism');
            expect(impressionismTag).toBeInTheDocument();
            await waitFor(() => {
                const itemsContainer = /** @type {HTMLElement} */ (listNode?.itemsNode);
                expect(within(itemsContainer).getByText('Claude Monet')).toBeInTheDocument();
            });
        });

        await step('Clears tags and verifies results', async () => {
            const tagsField = /** @type {TagField} */ (filtersForm.getField('tags-filter'));
            const deleteButtons = within(tagsField).getAllByRole('button', { name: /delete/i });
            expect(deleteButtons.length).toBe(3);

            await userEvent.click(deleteButtons[0], { delay });

            await waitFor(() => {
                const itemsContainer = /** @type {HTMLElement} */ (listNode?.itemsNode);
                const pagerNode = listNode?.querySelector('arpa-pager');
                expect(pagerNode?.children.length).toBe(0);
                expect(within(itemsContainer).queryByText('Wassily Kandinsky')).not.toBeInTheDocument();
            });

            await userEvent.click(deleteButtons[1], { delay: 200 });

            await waitFor(() => {
                const itemsContainer = /** @type {HTMLElement} */ (listNode?.itemsNode);

                expect(itemsContainer?.querySelectorAll('list-manager-item').length).toBe(2);
                expect(within(itemsContainer).queryByText('Caravaggio')).not.toBeInTheDocument();
                expect(within(itemsContainer).getByText('Claude Monet')).toBeInTheDocument();
            });

            await userEvent.click(deleteButtons[2], { delay });
            await waitFor(() => {
                const pagerNode = listNode?.querySelector('arpa-pager');
                expect(pagerNode?.children.length).toBeGreaterThan(0);
            });
        });
    }
};

export default ListFiltersStory;
