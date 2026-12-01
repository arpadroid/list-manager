/**
 * @typedef {import('../listManager/listManager.js').default} ListManager
 * @typedef {import('@arpadroid/navigation').IconMenu} IconMenu
 * @typedef {import('@storybook/web-components-vite').Meta} Meta
 * @typedef {import('@storybook/web-components-vite').StoryObj} StoryObj
 */

import { attrString } from '@arpadroid/tools';
import { userEvent, within, waitFor, expect } from 'storybook/test';
import { playSetup, renderSimple } from '../listManager/stories/listManager.stories.util.js';
import { Static as ListStory } from '../listManager/stories/listManager.stories.js';

const html = String.raw;

/** @type {Meta} */
const Default = {
    ...ListStory,
    title: 'List Manager/Controls/Views',
    args: {
        hasResource: true,
        hasPager: false,
        controls: 'views',
        id: 'list-views',
        title: 'List Views',
        itemsPerPage: 10,
        hasInfo: false,
        views: 'list,grid,list-compact,grid-compact'
    },
    parameters: {
        layout: 'flexColumn'
    },
    render: renderSimple
};

/** @type {StoryObj} */
export const Render = Default;

/** @type {StoryObj} */
export const Test = {
    args: {
        ...Default.args,
        id: 'test-views',
        title: 'List Views Test',
        view: 'list'
    },
    play: async ({ canvasElement, step }) => {
        const setup = await playSetup(canvasElement);
        const { canvas, listNode } = setup;
        await listNode?.onRendered({ patient: true });
        /** @type {IconMenu | null} */
        const iconMenu = canvasElement.querySelector('list-views icon-menu');
        const viewsMenu = /** @type {HTMLElement} */ (iconMenu?.navigation);

        const delay = 100;

        await listNode?.setView('list');
        await step('Renders the menu with the expected views', async () => {
            expect(viewsMenu).toBeInTheDocument();
            await waitFor(() => {
                const listView = within(viewsMenu).getByText('List');
                const gridView = within(viewsMenu).getByText('Grid');
                const listCompactView = within(viewsMenu).getByText('List Compact');
                const gridCompactView = within(viewsMenu).getByText('Grid Compact');
                expect(listView).toBeInTheDocument();
                expect(gridView).toBeInTheDocument();
                expect(listCompactView).toBeInTheDocument();
                expect(gridCompactView).toBeInTheDocument();
                expect(viewsMenu?.querySelectorAll('nav-link')).toHaveLength(4);
            });
        });

        await step('Opens the Views menu and verifies the list item is selected', async () => {
            const viewsButton = canvas.getByRole('button', { name: /Views/i });
            await userEvent.click(viewsButton, { delay });
            await waitFor(() => {
                const listView = within(viewsMenu).getByText('List').closest('button');
                expect(listView).toHaveAttribute('aria-current', 'location');
                expect(listNode).toHaveClass('listView--list');
            });
        });

        await step('Clicks on the Grid view and verifies the list item is selected', async () => {
            const gridView = within(viewsMenu).getByText('Grid').closest('button');
            gridView && userEvent.click(gridView, { delay });
            await waitFor(() => {
                expect(gridView).toHaveAttribute('aria-current', 'location');
                expect(listNode).toHaveClass('listView--grid');
            });
        });

        await step('Clicks on the Grid Compact view and verifies the list item is selected', async () => {
            const gridCompactView = within(viewsMenu).getByText('Grid Compact').closest('button');
            gridCompactView && userEvent.click(gridCompactView, { delay });
            await waitFor(() => {
                expect(gridCompactView).toHaveAttribute('aria-current', 'location');
                expect(listNode).toHaveClass('listView--grid-compact');
            });
        });

        await step('Clicks on the List Compact view and verifies the list item is selected', async () => {
            const listCompactView = within(viewsMenu).getByText('List Compact').closest('button');
            listCompactView && userEvent.click(listCompactView, { delay });
            await waitFor(() => {
                expect(listCompactView).toHaveAttribute('aria-current', 'location');
                expect(listNode).toHaveClass('listView--list-compact');
                expect(listNode).not.toHaveClass('listView--list');
                expect(listNode).not.toHaveClass('listView--grid');
                expect(listNode).not.toHaveClass('listView--grid-compact');
                expect(listNode?.querySelector('list-manager-item tag-list')).toBeInTheDocument();
            });
        });

        await step('Returns to the List view and verifies the list item is selected', async () => {
            const listView = within(viewsMenu).getByText('List').closest('button');
            listView && userEvent.click(listView);
            await waitFor(() => {
                expect(listView).toHaveAttribute('aria-current', 'location');
                expect(listNode).toHaveClass('listView--list');
            });
        });
    }
};

/** @type {StoryObj} */
export const CustomView = {
    args: {
        id: 'custom-view',
        title: 'Custom View',
        titleIcon: 'dashboard',
        view: 'custom-view',
        views: 'list,custom-view',
        hasMessages: true,
        itemsPerPage: 2
    },
    play: async ({ canvasElement, step }) => {
        const setup = await playSetup(canvasElement);
        const { listNode, canvas } = setup;
        await listNode?.onRendered({ patient: true });

        await step('Renders the custom view', async () => {
            await listNode?.setView('custom-view');
            expect(listNode).toHaveClass('listView--custom-view');
            expect(canvas.getByRole('heading', { name: /Custom View/i })).toBeInTheDocument();
            await waitFor(() => {
                const imageContainer = canvasElement.querySelector('.test-image-container img');
                expect(imageContainer).toBeInTheDocument();
            });
            const customViewContent = canvasElement.querySelector('.listItem__customView__content');
            expect(customViewContent).toBeInTheDocument();
            const customViewHeader = canvasElement.querySelector('.listItem__customView__header');
            expect(customViewHeader).toBeInTheDocument();
            expect(canvas.getAllByText('custom text').length).toBeGreaterThan(1);
        });

        await step('Opens the Views menu and verifies the custom view item is selected', async () => {
            /** @type {IconMenu | null} */
            const iconMenu = canvasElement.querySelector('list-views icon-menu');
            const viewsMenu = /** @type {HTMLElement} */ (iconMenu?.navigation);
            const viewsButton = canvas.getByRole('button', { name: /Views/i });
            await userEvent.click(viewsButton);
            await waitFor(() => {
                const customView = within(viewsMenu).getByText('Custom View').closest('button');
                expect(customView).toHaveAttribute('aria-current', 'location');
            });
            expect(listNode).toHaveClass('listView--custom-view');
        });
    },
    render(args) {
        return html`
            <list-manager ${attrString(args)}>
                <arpa-zone name="messages">
                    <info-message>
                        This example demonstrates how to create a custom view for the list component. The custom view is
                        defined as a template with the type "view" and an id of our choice e.g. "custom-view". The
                        template can be styled using CSS and can include any HTML elements or components.
                        <br />
                    </info-message>
                </arpa-zone>

                <!-- List item template -->
                <template
                    template-type="list-item"
                    template-mode="append"
                    image="{portraitURL}"
                >
                    <arpa-zone name="tags">
                        <tag-item icon="calendar_month">{date}</tag-item>
                        <tag-item icon="palette">{movement}</tag-item>
                    </arpa-zone>
                    <arpa-zone name="nav">
                        <nav-link link="javascript:void(0)" icon-right="visibility">View</nav-link>
                        <nav-link link="javascript:void(0)" icon-right="edit">Edit</nav-link>
                    </arpa-zone>
                    <arpa-zone name="content">{legacy}</arpa-zone>
                </template>

                <!-- Custom View Template -->
                <template
                    template-type="view"
                    id="custom-view"
                    label="Custom View"
                    icon="dashboard"
                    title-icon="dashboard"
                >
                    <arpa-node name="main">
                        <div class="test-image-container">{image}</div>
                        <div class="listItem__customView__content">
                            <div class="listItem__customView__header">
                                <arpa-node name="titleWrapper" href="{titleLink}" tag="{getTitleTag()}">
                                    {titleIcon} {title}
                                </arpa-node>
                                {subtitle}{nav}
                            </div>
                            <arpa-node
                                tag="truncate-text"
                                name="content"
                                max-lines="4"
                                class="listItem__customView__body"
                                is-content
                            ></arpa-node>

                            <p class="custom-text">custom text</p>

                            {tags}
                        </div>
                    </arpa-node>
                </template>
            </list-manager>

            <!-- Custom View Styles -->

            <style>
                #storybook-root {
                    max-width: 600px;
                    margin: 0 auto;
                }

                .listItem--custom-view {
                    overflow: visible;
                    margin: 1rem 0;
                    width: 100%;
                    min-width: 100%;

                    .listItem__content {
                        display: block;
                        line-height: 1.5;
                    }

                    .listItem__image {
                        float: right;
                        margin: 0rem 0 2rem 2rem;
                        display: block;
                        width: 30%;
                    }

                    .listItem__main {
                        flex: none;
                        display: block;
                        max-width: 100%;
                        width: 100%;
                    }

                    .listItem__customView__body {
                        margin-top: 1.2rem;
                    }

                    .listItem__customView__header {
                        display: flex;
                        align-items: center;
                        gap: 1rem;
                    }

                    .iconMenu {
                        flex: 0 1 auto;
                    }
                }
                .custom-text {
                    font-style: italic;
                    font-weight: bold;
                    padding: 0.5rem 0;
                    position: relative;
                }
            </style>
        `;
    }
};

export default Default;
