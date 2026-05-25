import os

path = 'e:/setelight/terravision/frontend/src/pages/AppPage.tsx'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace('<div className="w-full h-full p-4">', '<div className="w-full h-full p-4 flex flex-col">')
content = content.replace('<div className="flex gap-2 mb-4 bg-white/5 border border-white/10 rounded-lg p-1 w-fit">', '<div className="flex gap-2 mb-4 bg-white/5 border border-white/10 rounded-lg p-1 w-fit flex-shrink-0">')
content = content.replace('<div className="h-[calc(100%-60px)] rounded-lg overflow-hidden">', '<div className="flex-1 rounded-lg overflow-hidden relative">')

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
