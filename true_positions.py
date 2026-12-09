import json

with open("font-generator.json", "r", encoding="utf-8") as file:
    data = json.load(file)

positions: list[tuple] = []

data = data["pageProps"]

for i, font in enumerate(data["allFonts"]):
    if font["data"]["characters"]["letters"]["uppercase"]:
        positions.append((i, font))

output = {}

for i, data in enumerate(positions):
    output[str(i)] = data[1]

with open("out.json", "w", encoding="utf-8") as file:
    json.dump({"fonts": output}, file, ensure_ascii=False, indent=2)
