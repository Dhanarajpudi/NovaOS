export interface NovaWindowOptions {
    id: string;
    title: string;
    width?: number;
    height?: number;
    content: string;
}

interface WindowState {
    minimized: boolean;
    maximized: boolean;
    previousLeft: string;
    previousTop: string;
    previousWidth: string;
    previousHeight: string;
}

export class WindowManager {

    private container: HTMLElement;
    private zIndex = 100;

    private states =
        new Map<string, WindowState>();

    constructor(containerId: string) {

        const container =
            document.getElementById(containerId);

        if (!container) {
            throw new Error(
                "Window container not found"
            );
        }

        this.container = container;
    }

    open(options: NovaWindowOptions): void {

        const existing =
            document.getElementById(options.id);

        if (existing) {

            this.restore(existing);
            this.focus(existing);

            return;
        }

        const windowElement =
            document.createElement("div");

        windowElement.id = options.id;

        windowElement.className =
            "nova-window";

        const width =
            options.width ?? 600;

        const height =
            options.height ?? 400;

        windowElement.style.width =
            `${width}px`;

        windowElement.style.height =
            `${height}px`;

        windowElement.style.left =
            `${180 + this.states.size * 25}px`;

        windowElement.style.top =
            `${80 + this.states.size * 25}px`;

        windowElement.style.zIndex =
            String(this.zIndex++);

        windowElement.innerHTML = `

            <div class="window-header">

                <div class="window-title-area">

                    <span class="window-app-icon">
                        ◈
                    </span>

                    <span class="window-title">
                        ${options.title}
                    </span>

                </div>

                <div class="window-controls">

                    <button
                        class="window-button minimize"
                        title="Minimize"
                    >
                        −
                    </button>

                    <button
                        class="window-button maximize"
                        title="Maximize"
                    >
                        □
                    </button>

                    <button
                        class="window-button close"
                        title="Close"
                    >
                        ×
                    </button>

                </div>

            </div>

            <div class="window-content">
                ${options.content}
            </div>

            <div class="resize-handle"></div>
        `;

        this.container.appendChild(
            windowElement
        );

        this.states.set(
            options.id,
            {
                minimized: false,
                maximized: false,
                previousLeft:
                    windowElement.style.left,
                previousTop:
                    windowElement.style.top,
                previousWidth:
                    windowElement.style.width,
                previousHeight:
                    windowElement.style.height
            }
        );

        this.setupWindow(
            windowElement
        );

        this.focus(
            windowElement
        );
    }

    private setupWindow(
        windowElement: HTMLElement
    ): void {

        const closeButton =
            windowElement.querySelector(
                ".close"
            );

        const minimizeButton =
            windowElement.querySelector(
                ".minimize"
            );

        const maximizeButton =
            windowElement.querySelector(
                ".maximize"
            );

        const header =
            windowElement.querySelector(
                ".window-header"
            ) as HTMLElement | null;


        /* CLOSE */

        closeButton?.addEventListener(
            "click",
            (event) => {

                event.stopPropagation();

                this.close(
                    windowElement
                );
            }
        );


        /* MINIMIZE */

        minimizeButton?.addEventListener(
            "click",
            (event) => {

                event.stopPropagation();

                this.minimize(
                    windowElement
                );
            }
        );


        /* MAXIMIZE */

        maximizeButton?.addEventListener(
            "click",
            (event) => {

                event.stopPropagation();

                this.toggleMaximize(
                    windowElement
                );
            }
        );


        /* FOCUS */

        windowElement.addEventListener(
            "mousedown",
            () => {

                this.focus(
                    windowElement
                );
            }
        );


        /* DOUBLE CLICK TITLE BAR */

        header?.addEventListener(
            "dblclick",
            () => {

                this.toggleMaximize(
                    windowElement
                );
            }
        );


        /* DRAG */

        if (header) {

            this.enableDragging(
                windowElement,
                header
            );
        }


        /* RESIZE */

        const resizeHandle =
            windowElement.querySelector(
                ".resize-handle"
            ) as HTMLElement | null;

        if (resizeHandle) {

            this.enableResizing(
                windowElement,
                resizeHandle
            );
        }
    }


    /* =====================================
       FOCUS
    ===================================== */

    private focus(
        windowElement: HTMLElement
    ): void {

        this.zIndex++;

        windowElement.style.zIndex =
            String(this.zIndex);

        document
            .querySelectorAll(
                ".nova-window"
            )
            .forEach(
                (window) => {

                    window.classList.remove(
                        "active-window"
                    );
                }
            );

        windowElement.classList.add(
            "active-window"
        );
    }


    /* =====================================
       CLOSE
    ===================================== */

    private close(
        windowElement: HTMLElement
    ): void {

        const id =
            windowElement.id;

        windowElement.classList.add(
            "closing"
        );

        setTimeout(
            () => {

                windowElement.remove();

                this.states.delete(id);

            },
            180
        );
    }


    /* =====================================
       MINIMIZE
    ===================================== */

    private minimize(
        windowElement: HTMLElement
    ): void {

        const state =
            this.states.get(
                windowElement.id
            );

        if (!state) return;

        state.minimized = true;

        windowElement.classList.add(
            "minimized"
        );
    }


    /* =====================================
       RESTORE
    ===================================== */

    private restore(
        windowElement: HTMLElement
    ): void {

        const state =
            this.states.get(
                windowElement.id
            );

        if (!state) return;

        state.minimized = false;

        windowElement.classList.remove(
            "minimized"
        );

        this.focus(
            windowElement
        );
    }


    /* =====================================
       MAXIMIZE
    ===================================== */

    private toggleMaximize(
        windowElement: HTMLElement
    ): void {

        const state =
            this.states.get(
                windowElement.id
            );

        if (!state) return;


        if (!state.maximized) {

            state.previousLeft =
                windowElement.style.left;

            state.previousTop =
                windowElement.style.top;

            state.previousWidth =
                windowElement.style.width;

            state.previousHeight =
                windowElement.style.height;


            windowElement.classList.add(
                "maximized"
            );

            state.maximized = true;

        } else {

            windowElement.classList.remove(
                "maximized"
            );

            windowElement.style.left =
                state.previousLeft;

            windowElement.style.top =
                state.previousTop;

            windowElement.style.width =
                state.previousWidth;

            windowElement.style.height =
                state.previousHeight;

            state.maximized = false;
        }

        this.focus(
            windowElement
        );
    }


    /* =====================================
       DRAGGING
    ===================================== */

    private enableDragging(
        windowElement: HTMLElement,
        header: HTMLElement
    ): void {

        let dragging = false;

        let offsetX = 0;
        let offsetY = 0;


        header.addEventListener(
            "mousedown",
            (event: MouseEvent) => {

                const state =
                    this.states.get(
                        windowElement.id
                    );

                if (
                    state?.maximized
                ) {
                    return;
                }

                dragging = true;

                const rect =
                    windowElement.getBoundingClientRect();

                offsetX =
                    event.clientX - rect.left;

                offsetY =
                    event.clientY - rect.top;

                this.focus(
                    windowElement
                );

                event.preventDefault();
            }
        );


        document.addEventListener(
            "mousemove",
            (event: MouseEvent) => {

                if (!dragging) return;

                const containerRect =
                    this.container.getBoundingClientRect();

                let left =
                    event.clientX -
                    containerRect.left -
                    offsetX;

                let top =
                    event.clientY -
                    containerRect.top -
                    offsetY;


                const maxLeft =
                    containerRect.width -
                    windowElement.offsetWidth;

                const maxTop =
                    containerRect.height -
                    windowElement.offsetHeight;


                left =
                    Math.max(
                        0,
                        Math.min(
                            left,
                            maxLeft
                        )
                    );

                top =
                    Math.max(
                        0,
                        Math.min(
                            top,
                            maxTop
                        )
                    );


                windowElement.style.left =
                    `${left}px`;

                windowElement.style.top =
                    `${top}px`;
            }
        );


        document.addEventListener(
            "mouseup",
            () => {

                dragging = false;

            }
        );
    }


    /* =====================================
       RESIZING
    ===================================== */

    private enableResizing(
        windowElement: HTMLElement,
        handle: HTMLElement
    ): void {

        let resizing = false;

        let startX = 0;
        let startY = 0;

        let startWidth = 0;
        let startHeight = 0;


        handle.addEventListener(
            "mousedown",
            (event: MouseEvent) => {

                const state =
                    this.states.get(
                        windowElement.id
                    );

                if (
                    state?.maximized
                ) {
                    return;
                }

                resizing = true;

                startX =
                    event.clientX;

                startY =
                    event.clientY;

                startWidth =
                    windowElement.offsetWidth;

                startHeight =
                    windowElement.offsetHeight;

                this.focus(
                    windowElement
                );

                event.preventDefault();

                event.stopPropagation();
            }
        );


        document.addEventListener(
            "mousemove",
            (event: MouseEvent) => {

                if (!resizing) return;

                const newWidth =
                    Math.max(
                        300,
                        startWidth +
                        event.clientX -
                        startX
                    );

                const newHeight =
                    Math.max(
                        200,
                        startHeight +
                        event.clientY -
                        startY
                    );


                windowElement.style.width =
                    `${newWidth}px`;

                windowElement.style.height =
                    `${newHeight}px`;
            }
        );


        document.addEventListener(
            "mouseup",
            () => {

                resizing = false;

            }
        );
    }
}