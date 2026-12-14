extends Node2D

@onready var player: PlayerController = $YSortWorld/Player
@onready var joystick: VirtualJoystick = $HUD/VirtualJoystick
@onready var info_label: Label = $HUD/TopBar/InfoLabel
@onready var dialog_label: Label = $HUD/DialogBox/DialogLabel
@onready var chest: StaticBody2D = $YSortWorld/Chest

func _ready() -> void:
	joystick.direction_changed.connect(player.set_touch_direction)
	PlayerData.berries_changed.connect(_update_hud)
	chest.message_triggered.connect(_show_dialog)
	_update_hud(PlayerData.berries)
	_show_dialog("Benvenuto sull'Isola di Dawn, %s! Usa il joystick per esplorare." % PlayerData.captain_name)

func _update_hud(berries_val: int) -> void:
	var swim_txt := "Nuoto: SÌ" if PlayerData.can_swim else "Nuoto: NO (Fruttato)"
	info_label.text = "%s | %s | %s | Berry: %d" % [
		PlayerData.captain_name,
		PlayerData.fruit_name,
		swim_txt,
		berries_val
	]

func _show_dialog(txt: String) -> void:
	dialog_label.text = txt

func _on_action_button_pressed() -> void:
	player.try_interact()
