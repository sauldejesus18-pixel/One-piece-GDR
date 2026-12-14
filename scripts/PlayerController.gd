extends CharacterBody2D
class_name PlayerController

@export var move_speed: float = 180.0
var touch_direction: Vector2 = Vector2.ZERO
var interactable_target: Node = null

@onready var sprite: Sprite2D = $Sprite2D

func _physics_process(_delta: float) -> void:
	var input_dir := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	if touch_direction.length() > 0.1:
		input_dir = touch_direction.normalized()
	
	velocity = input_dir * move_speed
	# Gestisce le collisioni fisiche: il personaggio non attraversa rocce, alberi, mare o forzieri
	move_and_slide()
	
	if input_dir.x != 0:
		sprite.flip_h = input_dir.x < 0

func set_touch_direction(dir: Vector2) -> void:
	touch_direction = dir

func try_interact() -> void:
	if interactable_target and interactable_target.has_method("interact"):
		interactable_target.interact()
