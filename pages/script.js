const body = document.body;
const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

async function discoverPages() {
    const url = "" + "https://api.github.com/repos/pytmg/pytmg.github.io/git/trees/main?recursive=1";

    const response = await fetch(url);
    if (!response.ok) throw new Error(`GitHub API error: ${response.status}`);

    const data = await response.json();
    if (data.truncated) throw new Error("Repository tree was truncated.");

    const pages = data.tree
        .filter(file =>
            file.type === "blob" &&
            (file.path === "index.html" || file.path.endsWith("/index.html"))
        )
        .map(file => file.path === "index.html"
            ? ""
            : file.path.replace(/\/index\.html$/, "")
        );

    const tree = {};

    for (const path of pages) {
        let current = tree;

        for (const part of path.split("/").filter(Boolean)) {
            current[part] ??= {};
            current = current[part];
        }
    }

    function renderTree(node, path = "", depth = 0) {
        return Object.entries(node)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([name, children]) => {
                const currentPath = path ? `${path}/${name}` : name;
                const indent = "&nbsp;".repeat(depth * 4);

                return `
                    <div>
                        ${indent}<a href="/${currentPath}/">${name}/</a>
                    </div>
                    ${renderTree(children, currentPath, depth + 1)}
                `;
            })
            .join("");
    }

    body.innerHTML = `
        <a href="/">/</a>
        ${renderTree(tree)}
    `;
}

const setdark = () => {
    if (isDark) {
        body.style.backgroundColor = "#000";
        body.style.color = "#fff";
        document.querySelectorAll("a").forEach(i => {
            i.style.color = isDark ? "#82b2ff" : "blue"
        })
    }
}

discoverPages().then(_ => {
    setdark()
})
.catch(error => {
    setdark()
    body.textContent = `Error: ${error.message}`;
});