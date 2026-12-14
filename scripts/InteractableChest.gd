extends StaticBody2D

@export var berries_reward: int = 1500
@export var item_message: String = "Hai trovato una mappa nautica e 1.500 Berry!"
var opened: bool = false

signal message_triggered(text: String)

func _on_interaction_area_body_entered(body: Node2D) -> void:
	if body is PlayerController:
		body.interactable_target = self

func _on_interaction_area_body_exited(body: Node2D) -> void:
	if body is PlayerController and body.interactable_target == self:
		body.interactable_target = null

func interact() -> void:
	if opened:
		emit_signal("message_triggered", "Il forziere è già vuoto.")
		return
	opened = true
	PlayerData.add_berries(berries_reward)
	$Sprite2D.modulate = Color(0.5, 0.5, 0.5, 1.0)
	emit_signal("message_triggered", item_message)
