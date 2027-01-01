document.addEventListener("DOMContentLoaded", async () => {
    const counters = [...document.querySelectorAll(".view-count")];

    if (!counters.length) {
        return;
    }

    const currentPath = window.location.pathname;
    const isSinglePost =
    currentPath.startsWith("/posts/") &&
    currentPath !== "/posts/";

    const setCount = (path, views) => {
        document
        .querySelectorAll(`.view-count[data-post="${CSS.escape(path)}"]`)
        .forEach((counter) => {
            if (views > 0) {
                counter.textContent = String(views);
            }
        });
    };

    const getViews = async (path) => {
        const response = await fetch(
            `/api/views?path=${encodeURIComponent(path)}`
        );

        if (!response.ok) {
            throw new Error(`Could not load views: ${response.status}`);
        }

        return response.json();
    };

    const countView = async (path) => {
        const response = await fetch("/api/views", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ path })
        });

        if (!response.ok) {
            throw new Error(`Could not count view: ${response.status}`);
        }

        return response.json();
    };

    try {
        if (isSinglePost) {
            const initialData = await getViews(currentPath);
            setCount(initialData.path, initialData.views);

            const sessionKey = `view-counted:${currentPath}`;

            if (sessionStorage.getItem(sessionKey)) {
                return;
            }

            setTimeout(async () => {
                try {
                    if (document.visibilityState !== "visible") {
                        return;
                    }

                    const data = await countView(currentPath);
                    sessionStorage.setItem(sessionKey, "true");
                    setCount(data.path, data.views);
                } catch (error) {
                    console.warn("Unable to count this post view.", error);
                }
            }, 10_000);

            return;
        }

        await Promise.all(
            counters.map(async (counter) => {
                const path = counter.dataset.post;

                if (!path) {
                    return;
                }

                const data = await getViews(path);
                setCount(data.path, data.views);
            })
        );
    } catch (error) {
        console.warn("Unable to load view counts.", error);
    }
});
