extends Node

enum FruitCategory { NONE, CANONICAL, CUSTOM_EVOLVING }

var captain_name: String = "Capitano"
var fruit_category: FruitCategory = FruitCategory.NONE
var fruit_name: String = "Nessun Frutto (Maestro Haki)"
var fruit_evolution_stage: int = 1
var can_swim: bool = true
var berries: int = 0

signal berries_changed(new_amount: int)

func setup_character(p_name: String, category: FruitCategory, selected_fruit: String) -> void:
	captain_name = p_name if p_name.strip_edges() != "" else "Capitano"
	fruit_category = category
	fruit_name = selected_fruit
	fruit_evolution_stage = 1
	can_swim = (category == FruitCategory.NONE)

func evolve_custom_fruit() -> void:
	if fruit_category == FruitCategory.CUSTOM_EVOLVING and fruit_evolution_stage < 3:
		fruit_evolution_stage += 1

func add_berries(amount: int) -> void:
	berries += amount
	emit_signal("berries_changed", berries)
