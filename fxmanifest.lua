fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'redriverv_inventory'
author 'Red River Roleplay'
description 'Inventory UI + SQL-Backend (Listen, Tasche, Kofferraum, Lager)'
version '0.2.0'

dependencies {
    'oxmysql',
}

ui_page 'html/index.html'

shared_scripts {
    'shared/config.lua',
    'items/items.lua',
    'items/weapons.lua',
    'shared/items.lua',
}

client_scripts {
    'client.lua',
}

server_scripts {
    '@oxmysql/lib/MySQL.lua',
    'server/db.lua',
    'server/inventory.lua',
    'server/main.lua',
}

files {
    'html/index.html',
    'html/style.css',
    'html/script.js',
}
