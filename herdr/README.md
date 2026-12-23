# Cockpit (herdr)

One terminal window (Windows Terminal, or iTerm2 on the Mac) where herdr arranges omp agents, a task list (`tasks`), lazygit, and nvim as a popup, for a single project. Closing the window keeps everything running; after a herdr restart or a reboot the layout comes back and omp resumes its conversation. Panes can be moved and resized with the mouse or keys. The same files work on Windows, Mac and Linux.

## Windows setup

Install tools:
```
winget install -e --id JesseDuffield.lazygit
winget install -e --id tree-sitter.tree-sitter-cli
winget install -e --id BrechtSanders.WinLibs.POSIX.UCRT
```

Wire it up (after writing `config.toml`, `windows.toml`, `layout.json`, `cockpit`, and `nvim/`):
```
cd ~/Repositories/dotfiles
cat herdr/config.toml herdr/windows.toml > "$APPDATA/herdr/config.toml"
herdr server reload-config
export MSYS=winsymlinks:nativestrict
ln -s "$PWD/nvim" "$LOCALAPPDATA/nvim"
ln -s "$PWD/herdr/cockpit" ~/.local/bin/cockpit
ln -s "$PWD/herdr/tasks" ~/.local/bin/tasks
herdr plugin link "$(cygpath -w "$PWD/herdr/plugin")"
mkdir -p "$LOCALAPPDATA/lazygit" && ln -sf "$PWD/lazygit/config.yml" "$LOCALAPPDATA/lazygit/config.yml"
nvim --headless "+Lazy! sync" +qa
```

> On Windows, herdr's config is generated from `config.toml` and `windows.toml`. After editing either file, re-run the `cat … > config.toml` line and `herdr server reload-config`. Changes made in herdr's settings screen on Windows are lost on the next regeneration.

> Start the herdr server from a terminal opened *after* installing tools. Panes inherit the server's `PATH` (Git Bash keeps the old one in `ORIGINAL_PATH`), so a server started earlier won't find new tools.

> The tasks pane runs `tasks` (Node, no dependencies): the project's `package.json` scripts and `.vscode/tasks.json` tasks of type `shell`/`process`, one per line with a status icon: `●` running, `✓` done, `✗` failed, `○` not run or stopped. Nothing starts on its own. Keys: `j`/`k` or arrows select, `s` start/stop, `r` restart, `enter` opens the log as a herdr popup (`esc` closes it, the task keeps running), `?` shows the keys, `q` quits and stops all tasks. Test: `node --test herdr/tasks.test.js`.

## Mac (iTerm2)

```
xcode-select --install                                 # C compiler, if missing
brew install herdr bun node neovim lazygit tree-sitter-cli
cd <dotfiles> && git pull
mkdir -p ~/.config/herdr ~/.local/bin                  # ~/.local/bin must be on PATH
ln -sf "$PWD/herdr/config.toml" ~/.config/herdr/config.toml
ln -sfn "$PWD/nvim" ~/.config/nvim                     # move an existing ~/.config/nvim away first
ln -sf "$PWD/herdr/cockpit" ~/.local/bin/cockpit
ln -sf "$PWD/herdr/tasks" ~/.local/bin/tasks
herdr plugin link "$PWD/herdr/plugin"
mkdir -p ~/Library/Application\ Support/lazygit && ln -sf "$PWD/lazygit/config.yml" ~/Library/Application\ Support/lazygit/config.yml   # Linux: ~/.config/lazygit/
herdr integration install omp
```
No `windows.toml` here: zsh is already the Mac's shell.

## Linux / WSL Ubuntu (fallback)

Run the same commands as on the Mac, with different sources for the tools:
- herdr: `curl -fsSL https://herdr.dev/install.sh | sh`
- Neovim 0.12: the official release tarball, because apt's version is too old
- lazygit and tree-sitter CLI: release binaries
- compiler: `build-essential`
- bun and omp, as on your other machines

## Moving and resizing panes

| Do | How |
|---|---|
| Resize | Drag a border, or `prefix+r` for resize mode |
| Swap with neighbour | `prefix+shift+h/j/k/l` |
| Move between panes | `ctrl+alt+h/j/k/l` |
| Zoom one pane | `ctrl+alt+z` |
| Split | `ctrl+alt+d` (right), `ctrl+alt+shift+d` (down) |
| Full sidebar | `prefix+b` |
| nvim for files | `prefix+f` |
| Make an arrangement the default for new projects | Read the ratios with `herdr pane layout --current`, then put them, or a changed tree, into `layout.json` |

`prefix` is `ctrl+b`. herdr keeps each workspace's arrangement across restarts; `layout.json` only shapes new workspaces.

## Editing layout.json

`cockpit` walks the tree in `layout.json` and builds it with herdr's `pane split` / `rename` / `run` commands. Each node is either a `split` or a `pane`:
- `direction`: where the new (second) pane goes relative to `first` (`"right"` or `"down"`).
- `ratio`: the share of space kept by `first` after the split.
- `run`: text typed into that pane's zsh once it's ready.

## Undo (Windows)
```
printf 'onboarding = false\n' > "$APPDATA/herdr/config.toml" && herdr server reload-config
rm "$LOCALAPPDATA/nvim" ~/.local/bin/cockpit           # removes the links only
winget uninstall JesseDuffield.lazygit tree-sitter.tree-sitter-cli BrechtSanders.WinLibs.POSIX.UCRT
git -C ~/Repositories/dotfiles clean -n                # review, then remove herdr/ and nvim/
```
