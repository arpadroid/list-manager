/**
 * @typedef {import('../listManager/listManager.types.js').ListManagerConfigType} ListManagerConfigType
 * @typedef {import('../listManagerItem/listManagerItem.js').default} ListManagerItem
 * @typedef {import('@arpadroid/forms').Field} Field
 * @typedef {import('@arpadroid/navigation').IconMenu} IconMenu
 * @typedef {import('@storybook/web-components-vite').Meta<ListManagerConfigType>} Meta
 * @typedef {import('@storybook/web-components-vite').StoryObj<ListManagerConfigType>} Story
 */

import { within, waitFor, userEvent, expect, fn } from 'storybook/test';
import { attrString } from '@arpadroid/tools';
import { testParams } from '@arpadroid/module/storybook/helper';
import { playSetup } from '../listManager/stories/listManager.stories.util.js';
import { Static as ListStory } from '../listManager/stories/listManager.stories.js';

const html = String.raw;

/** @type {Meta} */
const Default = {
    ...ListStory,
    title: 'List Manager/Controls/Batch Operations',
    parameters: {
        layout: 'flexColumn'
    },
    args: {
        id: 'batch-operations',
        controls: ['batchOperations'],
        hasInfo: true,
        title: 'Batch Operations',
        hasResource: true,
        itemsPerPage: 5
    },
    render: args => {
        return html`
            <list-manager ${attrString(args)}>
                <arpa-zone name="batchOperations">
                    <select-option value="delete" icon="delete" label="Delete">
                        <delete-dialog container="#storybook-root" title="Delete items">
                            <arpa-zone name="content"> Are you sure you want to delete the selected items? </arpa-zone>
                        </delete-dialog>
                    </select-option>
                </arpa-zone>
                <template template-type="list-item" template-mode="append" truncate-lines="4" image="{portraitURL}">
                    <arpa-zone name="content">{legacy}</arpa-zone>
                </template>
            </list-manager>
        `;
    }
};

/** @type {Story} */
export const Render = {
    play: async ({ canvasElement }) => {
        await playSetup(canvasElement);
    }
};

/** @type {Story} */
export const Test = {
    parameters: testParams,
    args: {
        ...Default.args,
        id: 'test-batch-operations'
    },
    play: async ({ canvasElement, step, canvas }) => {
        const { listNode } = await playSetup(canvasElement);
        await listNode?.onRendered();
        await listNode?.promise;

        const button = canvas.getByRole('button', { name: /Batch Operations/i });
        const iconMenu = /** @type {IconMenu} */ (button.closest('icon-menu'));
        const combo = /** @type {HTMLElement} */ (iconMenu.nodes.nav);
        const form = /** @type {HTMLFormElement} */ (combo.querySelector('arpa-form'));
        const selectionFilter = form.getField('selectionFilter');

        const getItemCheckbox = () => canvasElement.querySelector('.listItem__checkbox');

        await step('Opens and renders Batch Operations panel.', async () => {
            const filtersMenu = canvas.getByRole('button', { name: /Batch Operations/i });
            await userEvent.click(filtersMenu);

            await waitFor(() => {
                expect(within(combo).getByText('Batch operations')).toBeInTheDocument();
                expect(canvas.getAllByText('No items selected')).toHaveLength(1);
                expect(canvas.getByText('Toggle all')).toBeInTheDocument();
                expect(canvas.queryAllByText('Show all items', { exact: false })).toHaveLength(2);
            });
        });

        await step('Opens selection filter and selects "show selected only"', async () => {
            await userEvent.click(selectionFilter.input);
            await userEvent.click(within(combo).getByText('Show selected only'));
        });

        // await step('')

        await step('Checks an item checkbox and verifies the selected item count.', async () => {
            await waitFor(() => {
                expect(getItemCheckbox()).toBeInTheDocument();
            });
            const listItem = /** @type {ListManagerItem} */ (canvasElement.querySelector('list-manager-item'));
            expect(listItem).toBeInTheDocument();
            await listItem.promise;
            const checkbox = await waitFor(() => listItem.querySelector('input[type="checkbox"]'));
            expect(checkbox).toBeInTheDocument();
            checkbox && (await userEvent.click(checkbox));
        });

        await step('Clicks on Select all and verifies the selected item count.', async () => {
            const filtersMenu = canvas.getByRole('button', { name: /Batch Operations/i });

            await userEvent.click(filtersMenu);

            const toggleAll = /** @type {Field} */ (form.getField('toggleAll'));
            const onChange = fn();
            toggleAll.on('change', onChange);
            const input = /** @type {HTMLInputElement} */ (toggleAll.input);
            await userEvent.click(input, { delay: 100 });
            await waitFor(() => {
                expect(onChange).toHaveBeenCalledTimes(1);
                expect(within(form).getByText(`${listNode?.getItemCount()} items selected`)).toBeInTheDocument();
            });

            await userEvent.click(input);
            await waitFor(() => {
                expect(onChange).toHaveBeenCalledTimes(2);
                expect(within(form).getByText('No items selected')).toBeInTheDocument();
                expect(canvas.getByRole('button', { name: /Clear active filters/i })).toBeInTheDocument();
            });

            await userEvent.click(canvas.getByRole('button', { name: /Clear active filters/i }), { delay: 100 });
        });

        await step('Selects the first two items', async () => {
            const listItems = canvasElement.querySelectorAll('list-manager-item');
            for (let i = 0; i < 2; i++) {
                const checkbox = await waitFor(() => listItems[i]?.querySelector('input[type="checkbox"]'));
                checkbox && (await userEvent.click(checkbox));
            }
        });

        await step('Reopens the menu and opens the batch operations dropdown', async () => {
            await userEvent.click(canvas.getByRole('button', { name: /Batch Operations/i }));
            await userEvent.click(canvas.getByText('Select an action'));
        });

        await step('Clicks on "Select an action", presses delete and calls callback', async () => {
            const onBatchOperation = fn();
            listNode?.on?.('batchOperation', onBatchOperation);
            const form = /** @type {HTMLFormElement} */ (combo.querySelector('arpa-form'));
            const actionsField = form.getField('actions');
            const deleteBtn = within(actionsField).getByRole('button', { name: /Delete/i });
            await userEvent.click(deleteBtn);
            await waitFor(() => {
                expect(onBatchOperation).toHaveBeenCalledOnce();
            });
        });

        await step('Clicks on "Delete" and verifies the dialog.', async () => {
            const options = /** @type {HTMLElement} */ (
                canvasElement.querySelector('.batchOperations__combo select-options')
            );
            const button = /** @type {HTMLButtonElement} */ (options?.querySelector('button'));

            await userEvent.click(button);
            const dialog = /** @type {HTMLElement} */ (await waitFor(() => document.querySelector('delete-dialog')));
            await waitFor(() => {
                expect(dialog).toBeInTheDocument();
                expect(within(dialog).getByText('Delete items')).toBeInTheDocument();
            });
        });
    }
};

export default Default;
