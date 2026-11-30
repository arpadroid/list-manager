/**
 * @typedef {import('../listManager/listManager.js').default} ListManager
 * @typedef {import('../listManager/listManager.types.js').ListManagerConfigType} ListManagerConfigType
 * @typedef {import('@storybook/web-components-vite').Meta<ListManagerConfigType>} Meta
 * @typedef {import('@storybook/web-components-vite').StoryObj<ListManagerConfigType>} StoryObj
 */
import { within, waitFor, expect, userEvent } from 'storybook/test';
import { attrString } from '@arpadroid/tools';
import { playSetup } from '../listManager/stories/listManager.stories.util.js';
import artists from '../../mockData/artists.json' with { type: 'json' };

const html = String.raw;

/** @type {Meta} */
const Default = {
    title: 'List Manager/Controls/Sort',
    component: 'list-manager',
    args: {
        hasResource: true,
        id: 'list-sort',
        hasInfo: true,
        controls: ['sort'],
        title: 'List Sort',
        itemsPerPage: 5
    },
    parameters: {
        layout: 'flexColumn'
    },
    render: args => {
        return html`<list-manager ${attrString(args)}>
            <template template-type="list-item" template-mode="append" truncate-lines="2" image="{portraitURL}">
                <arpa-zone name="content">{legacy}</arpa-zone>
            </template>
            <arpa-zone name="sort-options">
                <nav-link param-value="title" icon-right="sort_by_alpha"> Title </nav-link>
                <nav-link param-value="date" icon-right="calendar_month" default> Date </nav-link>
            </arpa-zone>
        </list-manager>`;
    },
    play: async ({ canvasElement }) => {
        await playSetup(canvasElement, {
            initList: true,
            items: artists,
            preRenderCallback: async ({ listResource }) => {
                await listResource?.setSort('title', 'asc');
                return true;
            }
        });
    }
};

/** @type {StoryObj} */
export const Render = Default;

/** @type {StoryObj} */
export const Test = {
    args: {
        id: 'test-sorted'
    },
    play: async ({ canvasElement, step }) => {
        const setup = await playSetup(canvasElement, {
            initList: true,
            items: [
                artists.find(item => item?.lastName === 'da Vinci'),
                artists.find(item => item?.lastName === 'Picasso'),
                artists.find(item => item?.firstName === 'Phidias')
            ].filter(item => item !== undefined),
            preRenderCallback: async ({ listResource }) => {
                await listResource?.clearFilters(false, false);
                await listResource?.setSort('title', 'desc');
                return true;
            }
        });
        const { canvas } = setup;
        const sortByButton = await waitFor(() => canvas.getByRole('button', { name: /Sort by/i }));

        const sortByMenu = sortByButton.closest('icon-menu');
        await sortByMenu.onRendered();
        const sortOrderButton = canvas.getByLabelText('Sort order');

        const sortByCombo = sortByMenu.navigation;
        sortByCombo && (await sortByCombo.promise);
        /** @type {ReturnType<typeof within>} */
        const combo = within(sortByCombo);

        /**
         * Asserts the index of an item in the list based on its name.
         * @param {string} name - The name of the item to check.
         * @param {number} index - The expected index of the item in the list.
         */
        const assertItemIndex = (name, index) => {
            const item = canvas.getByText(name).closest('list-manager-item');
            expect(Array.from(item.parentNode.children).indexOf(item)).toBe(index);
        };

        await step('Renders the sort controls.', async () => {
            expect(sortByButton).toBeInTheDocument();

            const sortedBy = canvas.getByRole('button', { name: /Sort by/i });
            expect(sortedBy).toBeInTheDocument();
            await waitFor(() => {
                expect(sortOrderButton).toHaveTextContent('Sorted descending');
            });
        });

        await step('Opens the sort menu and verifies "title" sort is selected.', async () => {
            await userEvent.click(sortByButton);
            await waitFor(() => {
                expect(sortByCombo.querySelector('a[aria-current="page"]')).toHaveTextContent('Title');
                expect(sortByCombo).toBeVisible();
            });
        });

        await step('Verifies items are sorted by title descending by default.', async () => {
            await waitFor(() => {
                assertItemIndex('Phidias', 0);
                assertItemIndex('Pablo Picasso', 1);
                assertItemIndex('Leonardo da Vinci', 2);
            });
        });

        await step('Sorts item descending by title and verifies items.', async () => {
            await userEvent.click(sortOrderButton);
            await waitFor(() => {
                expect(sortOrderButton).toHaveTextContent('ascending');
                assertItemIndex('Leonardo da Vinci', 0);
                assertItemIndex('Pablo Picasso', 1);
                assertItemIndex('Phidias', 2);
            });
        });

        await step('Selects "Date" sort option and verifies items', async () => {
            const dateLink = combo.getByText('Date').closest('a');
            await userEvent.click(dateLink);
            const tooltip = sortByButton.querySelector('.iconMenu__tooltip');
            await waitFor(() => {
                expect(tooltip).toHaveTextContent('Sorted by: Date');
                assertItemIndex('Phidias', 0);
                assertItemIndex('Leonardo da Vinci', 1);
                assertItemIndex('Pablo Picasso', 2);
            });
            await userEvent.click(sortOrderButton);
            await waitFor(() => {
                expect(sortOrderButton).toHaveTextContent('descending');
                assertItemIndex('Pablo Picasso', 0);
                assertItemIndex('Leonardo da Vinci', 1);
                assertItemIndex('Phidias', 2);
            });
        });

        await step(
            'Selects title again clears filters and verifies the default value "date" is selected.',
            async () => {
                const titleLink = combo.getByText('Title').closest('a');
                await userEvent.click(titleLink);

                await waitFor(() => {
                    expect(sortByMenu.querySelector('a[aria-current="page"]')).toHaveTextContent('Title');
                    assertItemIndex('Phidias', 0);
                });

                const clearBtn = canvas.getByRole('button', { name: 'Clear filters' });
                expect(clearBtn).toBeInTheDocument();
                await userEvent.click(clearBtn);
                await waitFor(() => {
                    expect(sortByCombo.querySelector('a[aria-current="page"]')).toHaveTextContent('Date');
                    assertItemIndex('Pablo Picasso', 0);
                });
            }
        );
    }
};

export default Default;
