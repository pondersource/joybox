export default require('OLSKRollupScaffold').OLSKRollupScaffoldScanStart(__dirname, {
	OLSKRollupPluginSwapTokens: Object.assign(require('OLSKUIAssets').OLSKUIAssetsSwapTokens(), {
		JBX_PLAY_PROXY_URL_TEMPLATE_SWAP_TOKEN: process.env.JBX_PLAY_PROXY_URL_TEMPLATE,
		OLSK_REPO_URL_SWAP_TOKEN: process.env.OLSK_REPO_URL,

 		OLSK_CRYPTO_PAIR_RECEIVER_PRIVATE_SWAP_TOKEN: process.env.OLSK_CRYPTO_PAIR_RECEIVER_PRIVATE,
 		OLSK_CRYPTO_PAIR_SENDER_PUBLIC_SWAP_TOKEN: process.env.OLSK_CRYPTO_PAIR_SENDER_PUBLIC,
	}),
});
