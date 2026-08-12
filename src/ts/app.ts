import {
    WindowManager
} from "./core/windowManager.js";


/* =========================================
   NOVAOS CORE
========================================= */

const windowManager =
    new WindowManager(
        "window-container"
    );


/* =========================================
   SYSTEM CLOCK
========================================= */

const clock =
    document.getElementById("clock");


function updateClock(): void {

    if (!clock) return;

    const now = new Date();

    const hours =
        now.getHours()
            .toString()
            .padStart(2, "0");

    const minutes =
        now.getMinutes()
            .toString()
            .padStart(2, "0");

    clock.textContent =
        `${hours}:${minutes}`;
}


updateClock();

setInterval(
    updateClock,
    1000
);


/* =========================================
   BOOT SYSTEM
========================================= */

const bootScreen =
    document.getElementById(
        "boot-screen"
    );

const bootProgress =
    document.getElementById(
        "boot-progress"
    );

const bootStatus =
    document.getElementById(
        "boot-status"
    );

const loginScreen =
    document.getElementById(
        "login-screen"
    );


const bootMessages = [
    "Initializing kernel...",
    "Loading system services...",
    "Preparing desktop...",
    "Loading applications...",
    "Starting NovaOS..."
];


let bootStep = 0;


function bootSystem(): void {

    if (!bootProgress || !bootStatus) {
        return;
    }

    const progress =
        Math.min(
            (bootStep + 1) * 20,
            100
        );

    bootProgress.style.width =
        `${progress}%`;

    bootStatus.textContent =
        bootMessages[bootStep];

    bootStep++;

    if (bootStep < bootMessages.length) {

        setTimeout(
            bootSystem,
            600
        );

    } else {

        setTimeout(
            showLoginScreen,
            800
        );
    }
}


/* =========================================
   LOGIN
========================================= */

function showLoginScreen(): void {

    bootScreen?.classList.add(
        "hidden"
    );

    loginScreen?.classList.add(
        "active"
    );
}


function login(): void {

    const passwordInput =
        document.getElementById(
            "password-input"
        ) as HTMLInputElement | null;

    const loginError =
        document.getElementById(
            "login-error"
        );

    const desktop =
        document.getElementById(
            "desktop"
        );


    if (!passwordInput) return;


    if (passwordInput.value === "nova") {

        if (loginError) {
            loginError.textContent = "";
        }

        loginScreen?.classList.remove(
            "active"
        );

        desktop?.classList.add(
            "ready"
        );

        passwordInput.value = "";

    } else {

        if (loginError) {

            loginError.textContent =
                "Incorrect password. Try again.";
        }

        passwordInput.value = "";

        passwordInput.focus();
    }
}


/* =========================================
   LOGIN EVENTS
========================================= */

const loginButton =
    document.getElementById(
        "login-button"
    );

loginButton?.addEventListener(
    "click",
    login
);


const passwordInput =
    document.getElementById(
        "password-input"
    ) as HTMLInputElement | null;


passwordInput?.addEventListener(
    "keydown",
    (event: KeyboardEvent) => {

        if (event.key === "Enter") {
            login();
        }

    }
);


/* =========================================
   DESKTOP APPLICATIONS
========================================= */

const desktopIcons =
    document.querySelectorAll(
        ".desktop-icon"
    );


desktopIcons.forEach(
    (icon) => {

        icon.addEventListener(
            "dblclick",
            () => {

                const app =
                    icon.getAttribute(
                        "data-app"
                    );


                if (app === "explorer") {

                    windowManager.open({

                        id: "file-explorer",

                        title: "File Explorer",

                        width: 700,

                        height: 450,

                        content: `
                            <h2>
                                File Explorer
                            </h2>

                            <p>
                                Welcome to NovaOS
                                File Explorer.
                            </p>
                        `
                    });

                }


                if (app === "notes") {

                    windowManager.open({

                        id: "notes-app",

                        title: "Notes",

                        width: 550,

                        height: 400,

                        content: `
                            <h2>Notes</h2>

                            <textarea
                                style="
                                    width:100%;
                                    height:280px;
                                    padding:10px;
                                "
                                placeholder="
                                    Start writing...
                                "
                            ></textarea>
                        `
                    });

                }


                if (app === "calculator") {

                    windowManager.open({

                        id: "calculator-app",

                        title: "Calculator",

                        width: 400,

                        height: 350,

                        content: `
                            <h2>
                                Calculator
                            </h2>

                            <p>
                                Calculator module
                                coming soon.
                            </p>
                        `
                    });

                }


                if (app === "terminal") {

                    windowManager.open({

                        id: "terminal-app",

                        title: "Terminal",

                        width: 650,

                        height: 400,

                        content: `
                            <div
                                style="
                                    background:#020617;
                                    color:#22c55e;
                                    height:100%;
                                    padding:15px;
                                    font-family:monospace;
                                "
                            >

                                NovaOS Terminal

                                <br><br>

                                nova@novaos:~$

                            </div>
                        `
                    });

                }

            }
        );
    }
);


/* =========================================
   START NOVAOS
========================================= */

bootSystem();