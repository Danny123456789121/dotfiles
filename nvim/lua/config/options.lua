-- Options are automatically loaded before lazy.nvim startup
-- Default options that are always set: https://github.com/LazyVim/LazyVim/blob/main/lua/lazyvim/config/options.lua
-- Add any additional options here

-- tree-sitter CLI only finds MSVC on Windows; point it at WinLibs gcc
if vim.fn.has("win32") == 1 then vim.env.CC = "gcc" end
