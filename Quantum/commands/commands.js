function CreateCommandData(Command) {
    if (Command === undefined) return;
    let CommandHTM = document.createElement("li");
    const CommandNameHTM = document.createElement("p");
    CommandNameHTM.textContent = Command.Name;

    const CommandDataHTM = document.createElement("ul");
    const CommandDescHTM = document.createElement("li");
    CommandDescHTM.innerHTML = `<p><b>Description</b>: ${Command.Description !== "" ? Command.Description : "No description provided"}</p>`;
    CommandDataHTM.appendChild(CommandDescHTM);

    if (Command.Aliases.length != 0) {
        const CommandAliasesHTM = document.createElement("li");
        const aliasesText = document.createElement("span");
        aliasesText.innerHTML = Command.Aliases.map(a => `<i>${a}</i>`).join(", ");
        CommandAliasesHTM.innerHTML = "<b>Aliases</b>: ";
        CommandAliasesHTM.appendChild(aliasesText);
        CommandDataHTM.appendChild(CommandAliasesHTM);
    }

    const CommandParamsHTM = document.createElement("li");
    if (Command.Params.length != 0) {
        CommandParamsHTM.innerHTML = "<b>Params</b>"
        const CommandParam = document.createElement("ul");
        Command.Params.forEach(param => {
            const PARAM = document.createElement("li");
            PARAM.innerHTML = `<p>${param.Name}</p><ul><li><b>Description</b>: ${param.Description}</li><li><b>Type</b>: ${param.Type}</li> ${!param.Required ? `<li><b>Default</b>: ${param.Default}</li>` : ""}</ul>`
            CommandParam.appendChild(PARAM)
        })
        CommandParamsHTM.appendChild(CommandParam);
    } else {
        CommandParamsHTM.innerHTML = "<p><b>Params</b>: No parameters provided</p>"
    }
    CommandDataHTM.appendChild(CommandParamsHTM);

    if (Command.Subcommands.length != 0) {
        const CommandSubsHTM = document.createElement("li");
        CommandSubsHTM.innerHTML = "<b>Subcommands</b>"
        let CommandSubsContentHTM = document.createElement("ul");
        Command.Subcommands.forEach(sub => {
            CommandSubsContentHTM.appendChild(CreateCommandData(sub))
        })
        CommandSubsHTM.appendChild(CommandSubsContentHTM);
        CommandDataHTM.appendChild(CommandSubsHTM);
    }

    CommandHTM.appendChild(CommandNameHTM);
    CommandHTM.appendChild(CommandDataHTM);
    return CommandHTM
}

fetch("cmds.json")
.then(res => res.json())
.then(data => {
    const CommandList = document.querySelector("#cmdls")
    data.forEach(command => {
        CommandList.appendChild(CreateCommandData(command))
    })
})
.catch(e => {
    const CommandList = document.querySelector("#cmdls")
    const yes = document.createElement("p")
    yes.textContent = "it blew up :("
    CommandList.appendChild(yes)
    console.error(e)
})