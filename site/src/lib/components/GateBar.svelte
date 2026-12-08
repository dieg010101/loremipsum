<script lang="ts">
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
