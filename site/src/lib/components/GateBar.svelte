<script lang="ts">
	// only for someone who came in with the password while the site is closed: says
	// that visitors see the card, and lets you lock this browser again.
</script>

<form class="bar bar--gate" method="post" action="/enter?/leave" data-sveltekit-reload>
	<span class="strong">password page is on</span>: visitors see “not open yet”. you’re in with the
	password. <button class="link-button" type="submit">lock</button>
</form>

<style>
	.bar--gate {
		left: auto;
		right: var(--margin);
	}
	.bar--gate .link-button {
		font: inherit;
	}
</style>
