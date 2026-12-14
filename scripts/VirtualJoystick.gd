extends Control
class_name VirtualJoystick

signal direction_changed(direction: Vector2)

@export var max_radius: float = 65.0
var is_dragging: bool = false
var center_pos: Vector2
var knob_pos: Vector2

func _ready() -> void:
	center_pos = size * 0.5
	knob_pos = center_pos

func _gui_input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		if event.pressed:
			is_dragging = true
			_update_knob(event.position)
		else:
			_reset_knob()
	elif event is InputEventScreenDrag and is_dragging:
		_update_knob(event.position)

func _update_knob(touch_pos: Vector2) -> void:
	var offset := touch_pos - center_pos
	if offset.length() > max_radius:
		offset = offset.normalized() * max_radius
	knob_pos = center_pos + offset
	queue_redraw()
	emit_signal("direction_changed", offset / max_radius)

func _reset_knob() -> void:
	is_dragging = false
	knob_pos = center_pos
	queue_redraw()
	emit_signal("direction_changed", Vector2.ZERO)

func _draw() -> void:
	draw_circle(center_pos, max_radius, Color(1, 1, 1, 0.18))
	draw_arc(center_pos, max_radius, 0, TAU, 32, Color(1, 1, 1, 0.45), 2.0)
	draw_circle(knob_pos, 26.0, Color(1, 0.85, 0.2, 0.75))
