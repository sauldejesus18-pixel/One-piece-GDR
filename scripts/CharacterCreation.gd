extends Control

@onready var name_input: LineEdit = $Panel/VBox/NameInput
@onready var category_option: OptionButton = $Panel/VBox/CategoryOption
@onready var fruit_option: OptionButton = $Panel/VBox/FruitOption
@onready var desc_label: Label = $Panel/VBox/DescLabel

const CANONICAL_FRUITS = [
	"Gomu Gomu no Mi (Paramisha - Gomma)",
	"Mera Mera no Mi (Rogia - Fuoco)",
	"Goro Goro no Mi (Rogia - Fulmine)",
	"Tori Tori no Mi: Fenice (Zoo-Zoo Mitologico)"
]

const CUSTOM_FRUITS = [
	"Kuro-Kuro no Mi (Inedito - Gravità & Ombra)",
	"Kessho-Kessho no Mi (Inedito - Cristallo Risonante)",
	"Jikan-Jikan no Mi (Inedito - Impulso Cinetico)"
]

func _ready() -> void:
	category_option.clear()
	category_option.add_item("1. Senza Frutto (Nuoto + Haki Rapido)", 0)
	category_option.add_item("2. Frutto Canonico (Poteri Classici)", 1)
	category_option.add_item("3. Frutto Inedito (Evolve con la Storia)", 2)
	category_option.item_selected.connect(_on_category_selected)
	_on_category_selected(0)

func _on_category_selected(index: int) -> void:
	fruit_option.clear()
	match index:
		0:
			fruit_option.disabled = true
			fruit_option.add_item("Nessun Frutto - Stile Fisico & Spade")
			desc_label.text = "Vantaggio: Puoi nuotare nel mare e sblocchi prima i 3 tipi di Haki."
		1:
			fruit_option.disabled = false
			for f in CANONICAL_FRUITS:
				fruit_option.add_item(f)
			desc_label.text = "Potere iconico immediato, ma perdi la capacità di nuotare in acque profonde."
		2:
			fruit_option.disabled = false
			for f in CUSTOM_FRUITS:
				fruit_option.add_item(f)
			desc_label.text = "Frutto mai catalogato: parte dallo Stadio 1 e si risveglia avanzando nell'avventura."

func _on_start_button_pressed() -> void:
	var cat_idx := category_option.selected
	var cat_enum := PlayerData.FruitCategory.NONE
	if cat_idx == 1:
		cat_enum = PlayerData.FruitCategory.CANONICAL
	elif cat_idx == 2:
		cat_enum = PlayerData.FruitCategory.CUSTOM_EVOLVING
	
	var selected_fruit_text := fruit_option.get_item_text(fruit_option.selected)
	PlayerData.setup_character(name_input.text, cat_enum, selected_fruit_text)
	get_tree().change_scene_to_file("res://scenes/StarterIsland.tscn")
