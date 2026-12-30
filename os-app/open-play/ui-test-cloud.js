const kDefaultRoute = require('./controller.js').OLSKControllerRoutes().shift();

const uLocalized = function (inputData) {
	return OLSKTestingLocalized(inputData, 'en');
};

describe('JBXPlay_Cloud', function () {

	describe('OLSKAppToolbar', function test_OLSKAppToolbar() {

		before(function () {
			return browser.OLSKVisit(kDefaultRoute);
		});

		before(function () {
			return browser.OLSKLauncherRun('ZDRLauncherItemFakeDispatchConnected');
		});

		before(function () {
			return browser.OLSKLauncherRun('ZDRLauncherItemFakeDispatchOnline');
		});

		it('sets OLSKAppToolbarCloudOffline', function () {
			browser.assert.text('.OLSKAppToolbarCloudStatus', uLocalized('OLSKAppToolbarCloudStatusOnline'));
		});

		context('offline', function () {

			before(function () {
				return browser.OLSKLauncherRun('ZDRLauncherItemFakeDispatchOffline');
			});

			it('sets OLSKAppToolbarCloudOffline', function () {
				browser.assert.text('.OLSKAppToolbarCloudStatus', uLocalized('OLSKAppToolbarCloudStatusOffline'));
			});
		
		});

		context('error', function () {

			before(function () {
				return browser.OLSKLauncherRun('ZDRLauncherItemFakeDispatchError');
			});

			it('sets OLSKAppToolbarCloudError', function () {
				browser.assert.text('.OLSKAppToolbarCloudStatus', uLocalized('OLSKAppToolbarCloudStatusError'));
			});
		
		});
	
	});

});
