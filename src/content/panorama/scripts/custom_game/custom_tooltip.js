function setupTooltip() {
	var text = $.GetContextPanel().GetAttributeString("text", "not-found");
	if (text && text[0] !== "#") {
		var localized = $.Localize("#" + text);
		if (localized !== "#" + text) {
			text = localized;
		}
	} else {
		text = $.Localize(text);
	}
	$("#TooltipText").text = text;
}
