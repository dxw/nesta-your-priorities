import { html, fixture, expect, aTimeout } from '@open-wc/testing';

import { YpPostActions } from '../yp-post-actions.js';
import '../yp-post-actions.js';
import { YpTestHelpers } from '../../common/test/setup-app.js';
import { YpAppUser } from '../../yp-app/YpAppUser.js';


describe('YpPostActions', () => {
  let element: YpPostActions;
  let fetchMock: any;
  // Fake the browser's online status
  const setOnline = (online: boolean) =>
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: online });

  before(async () => {
    fetchMock = YpTestHelpers.getFetchMock();
    await YpTestHelpers.setupApp();
  });

  beforeEach(async () => {
    element = await fixture(html`
      <yp-post-actions
        .post="${YpTestHelpers.getPost()}"
      ></yp-post-actions>
    `);
    await aTimeout(100);
  });

  describe('group vote limits', () => {
    let originalUserState: any;
    let originalDialogs: typeof window.appDialogs;
    let originalEndorsePost: typeof window.serverApi.endorsePost;
    let requests: { value: number; method: string }[];

    beforeEach(async () => {
      const appUser = window.appUser;
      originalUserState = {
        user: appUser.user,
        endorsementPostsIndex: appUser.endorsementPostsIndex,
        groupCurrentVoteCountIndex: appUser.groupCurrentVoteCountIndex,
        ensureLoginChecked: appUser.ensureLoginChecked,
        getBrowserFingerprintData: appUser.getBrowserFingerprintData,
      };
      originalDialogs = window.appDialogs;
      originalEndorsePost = window.serverApi.endorsePost;
      window.appDialogs = {
        getDialogAsync: (_name: string, callback: Function) => callback({}),
      } as unknown as typeof window.appDialogs;
      appUser.user = { ...YpTestHelpers.getUser(), Endorsements: [] };
      appUser.endorsementPostsIndex = {};
      appUser.groupCurrentVoteCountIndex = {};
      appUser.ensureLoginChecked = async () => true;
      appUser.getBrowserFingerprintData = async () => ({});
      requests = [];
      window.serverApi.endorsePost = async (_postId, method, body) => {
        requests.push({ value: body.value as number, method });
        return undefined;
      };
      const post = YpTestHelpers.getPost();
      post.Group.configuration.maxNumberOfGroupVotes = 1;
      element.post = post;
      await element.updateComplete;
    });

    afterEach(() => {
      Object.assign(window.appUser, originalUserState);
      window.appDialogs = originalDialogs;
      window.serverApi.endorsePost = originalEndorsePost;
    });

    const endorsement = (postId: number, value = 1) => ({
      post_id: postId,
      value,
      Post: { group_id: element.post.Group.id },
    } as YpEndorsement);

    it('updates and releases the button limit when votes on other posts change', async () => {
      window.appUser.updateEndorsementForPost(2, endorsement(2), element.post.Group);
      await aTimeout(20);
      await element.updateComplete;
      expect(element.numberOfGroupVotes).to.equal(1);
      expect(element.votingStateDisabled).to.equal(true);

      window.appUser.updateEndorsementForPost(2, endorsement(2, 0), element.post.Group);
      await aTimeout(20);
      await element.updateComplete;
      expect(element.numberOfGroupVotes).to.equal(0);
      expect(element.votingStateDisabled).to.equal(false);
    });

    it('rejects a new upvote at the limit even before count events arrive', async () => {
      window.appUser.user!.Endorsements = [endorsement(2)];
      element.allDisabled = true;
      await element.generateEndorsement(1);
      expect(requests).to.deep.equal([]);
      expect(element.allDisabled).to.equal(false);
    });

    it('allows withdrawing an existing upvote at the limit', async () => {
      window.appUser.user!.Endorsements = [endorsement(element.post.id)];
      element.endorseValue = 1;
      await element.generateEndorsement(1);
      expect(requests).to.deep.equal([{ value: 1, method: 'DELETE' }]);
    });

    it('allows downvotes at the limit but blocks converting one to an upvote', async () => {
      window.appUser.user!.Endorsements = [endorsement(2)];
      element.numberOfGroupVotes = 1;
      await element.updateComplete;
      const downButton = element.shadowRoot!.querySelector('#actionDown md-filled-icon-button') as HTMLElement & { disabled: boolean };
      expect(downButton.disabled).to.equal(false);
      await element.generateEndorsement(-1);
      element.endorseValue = -1;
      await element.generateEndorsement(1);
      expect(requests).to.deep.equal([{ value: -1, method: 'POST' }]);
    });

    it('counts only upvotes in the current group', async () => {
      window.appUser.user!.Endorsements = [
        endorsement(2, -1),
        endorsement(3, 0),
        { ...endorsement(4), Post: { group_id: element.post.Group.id + 1 } } as YpEndorsement,
      ];
      await element.generateEndorsement(1);
      expect(requests).to.deep.equal([{ value: 1, method: 'POST' }]);
    });

    it('checks the limit after login has loaded existing votes', async () => {
      window.appUser.ensureLoginChecked = async () => {
        window.appUser.user!.Endorsements = [endorsement(2)];
        return true;
      };
      await element.generateEndorsement(1);
      expect(requests).to.deep.equal([]);
    });

    it('rechecks the limit after fingerprint preparation', async () => {
      window.appUser.getBrowserFingerprintData = async () => {
        window.appUser.user!.Endorsements = [endorsement(2)];
        return {};
      };
      await element.generateEndorsement(1);
      expect(requests).to.deep.equal([]);
    });

    it('greys out every vote button while a vote is sent, so quick clicks stay within the limit of allowed votes', async () => {
      fetchMock.post('/api/users/createActivityFromApp', {});
      const otherPost = { ...element.post, id: 2 };
      const otherElement: YpPostActions = await fixture(html`
        <yp-post-actions .post="${otherPost}"></yp-post-actions>
      `);
      const button = (actions: YpPostActions, id: string) =>
        actions.shadowRoot!
          .querySelector(`#${id} md-filled-icon-button`)!
          .shadowRoot!.querySelector('button')!;

      window.serverApi.endorsePost = async (_postId, method, body) => {
        requests.push({ value: body.value as number, method });
        await aTimeout(100);
        return { endorsement: endorsement(element.post.id) };
      };

      button(element, 'actionUp').click();
      await aTimeout(20);
      expect(button(otherElement, 'actionUp').disabled).to.equal(true);
      expect(button(otherElement, 'actionDown').disabled).to.equal(true);
      button(otherElement, 'actionUp').click();

      await aTimeout(200);
      expect(requests).to.deep.equal([{ value: 1, method: 'POST' }]);
      expect(button(element, 'actionUp').disabled).to.equal(false);
      expect(button(otherElement, 'actionUp').disabled).to.equal(true);
      expect(button(otherElement, 'actionDown').disabled).to.equal(false);
    });

    it('greys out vote buttons while another tab sends a vote', async () => {
      const otherTab: HTMLIFrameElement = await fixture(html`<iframe></iframe>`);
      const otherTabStorage = otherTab.contentWindow!.localStorage;
      const button = element.shadowRoot!.querySelector('#actionUp md-filled-icon-button') as HTMLElement & { disabled: boolean };

      try {
        otherTabStorage.setItem('yp-sending-vote', 'true');
        await aTimeout(100);
        expect(button.disabled).to.equal(true);
        otherTabStorage.setItem('yp-sending-vote', 'false');
        await aTimeout(100);
        expect(button.disabled).to.equal(false);
      } finally {
        localStorage.removeItem('yp-sending-vote');
      }
    });

    it('brings the vote buttons back after 30 seconds if the other tab closes before its vote is sent', async () => {
      const otherTab: HTMLIFrameElement = await fixture(html`<iframe></iframe>`);
      const otherTabStorage = otherTab.contentWindow!.localStorage;
      const button = element.shadowRoot!.querySelector('#actionUp md-filled-icon-button') as HTMLElement & { disabled: boolean };
      const originalSetTimeout = window.setTimeout;
      // Shortens the 30 seconds to 100 milliseconds, so the test doesn't have to wait
      window.setTimeout = ((callback: () => void, delay?: number) =>
        originalSetTimeout(callback, delay === 30 * 1000 ? 100 : delay)) as typeof window.setTimeout;

      try {
        otherTabStorage.setItem('yp-sending-vote', 'true');
        await aTimeout(50);
        expect(button.disabled).to.equal(true);
        await aTimeout(150);
        expect(button.disabled).to.equal(false);
        expect(localStorage.getItem('yp-sending-vote')).to.equal('false');
      } finally {
        window.setTimeout = originalSetTimeout;
        localStorage.removeItem('yp-sending-vote');
      }
    });

    it('greys out vote buttons in a tab opened while another tab sends a vote, for what is left of the 30 seconds', async () => {
      const originalAppUser = window.appUser;
      const thirtySeconds = 30 * 1000;
      const timeLeft = 100;
      const extraWait = 50;

      try {
        localStorage.setItem('yp-sending-vote', 'true');
        localStorage.setItem('yp-sending-vote-started', String(Date.now() - thirtySeconds + timeLeft));
        window.appUser = new YpAppUser(window.serverApi, true);
        const newTab: YpPostActions = await fixture(html`
          <yp-post-actions .post="${YpTestHelpers.getPost()}"></yp-post-actions>
        `);
        const button = newTab.shadowRoot!.querySelector('#actionUp md-filled-icon-button') as HTMLElement & { disabled: boolean };
        expect(button.disabled).to.equal(true);
        await aTimeout(timeLeft + extraWait);
        expect(button.disabled).to.equal(false);
      } finally {
        window.appUser = originalAppUser;
        localStorage.removeItem('yp-sending-vote');
        localStorage.removeItem('yp-sending-vote-started');
      }
    });

    it('ignores a vote left over from a tab that closed over 30 seconds ago', async () => {
      const originalAppUser = window.appUser;
      const thirtyOneSeconds = 31 * 1000;

      try {
        localStorage.setItem('yp-sending-vote', 'true');
        localStorage.setItem('yp-sending-vote-started', String(Date.now() - thirtyOneSeconds));
        window.appUser = new YpAppUser(window.serverApi, true);
        const newTab: YpPostActions = await fixture(html`
          <yp-post-actions .post="${YpTestHelpers.getPost()}"></yp-post-actions>
        `);
        const button = newTab.shadowRoot!.querySelector('#actionUp md-filled-icon-button') as HTMLElement & { disabled: boolean };
        expect(button.disabled).to.equal(false);
      } finally {
        window.appUser = originalAppUser;
        localStorage.removeItem('yp-sending-vote');
        localStorage.removeItem('yp-sending-vote-started');
      }
    });

    describe('when another tab finishes a vote', () => {
      let otherTabStorage: Storage;
      let originalIsLoggedIn: typeof window.serverApi.isloggedin;
      let originalAnonymousGroup: typeof window.appGlobals.currentAnonymousGroup;
      let originalAnonymousUser: typeof window.appGlobals.currentAnonymousUser;
      const button = (id: string) =>
        element.shadowRoot!.querySelector(`#${id} md-filled-icon-button`) as HTMLElement & { disabled: boolean };

      before(() => {
        fetchMock.get('/api/domains/1/my_domains', [], YpTestHelpers.fetchMockConfig);
      });

      beforeEach(async () => {
        const otherTab: HTMLIFrameElement = await fixture(html`<iframe></iframe>`);
        otherTabStorage = otherTab.contentWindow!.localStorage;
        originalIsLoggedIn = window.serverApi.isloggedin;
        originalAnonymousGroup = window.appGlobals.currentAnonymousGroup;
        originalAnonymousUser = window.appGlobals.currentAnonymousUser;
      });

      afterEach(() => {
        window.serverApi.isloggedin = originalIsLoggedIn;
        window.appGlobals.currentAnonymousGroup = originalAnonymousGroup;
        window.appGlobals.currentAnonymousUser = originalAnonymousUser;
        localStorage.removeItem('yp-sending-vote');
        window.clearTimeout(window.appUser.sendingVoteTimer);
        window.appUser.isSendingVote = false;
      });

      it('picks up the anonymous visitor and their vote before bringing the buttons back', async () => {
        window.appUser.user = null;
        window.appGlobals.currentAnonymousGroup = element.post.Group;
        // A slow reply from the site, so the test can check the buttons while it loads
        window.serverApi.isloggedin = async () => {
          await aTimeout(100);
          return {
            ...YpTestHelpers.getUser(),
            id: 99,
            profile_data: { isAnonymousUser: true },
            Endorsements: [endorsement(2)],
          } as YpUserData;
        };

        otherTabStorage.setItem('yp-sending-vote', 'true');
        await aTimeout(20);
        otherTabStorage.setItem('yp-sending-vote', 'false');
        await aTimeout(50);
        expect(button('actionDown').disabled).to.equal(true);

        await aTimeout(100);
        expect(window.appUser.user!.id).to.equal(99);
        expect(button('actionDown').disabled).to.equal(false);
        expect(button('actionUp').disabled).to.equal(true);
      });

      it('loads the latest votes before bringing the buttons back after 30 seconds', async () => {
        const originalSetTimeout = window.setTimeout;
        window.setTimeout = ((callback: () => void, delay?: number) =>
          originalSetTimeout(callback, delay === 30 * 1000 ? 100 : delay)) as typeof window.setTimeout;
        // The other tab's vote was saved before it closed
        window.serverApi.isloggedin = async () =>
          ({ ...YpTestHelpers.getUser(), Endorsements: [endorsement(2)] } as YpUserData);

        try {
          otherTabStorage.setItem('yp-sending-vote', 'true');
          await aTimeout(200);
          expect(button('actionDown').disabled).to.equal(false);
          expect(button('actionUp').disabled).to.equal(true);
        } finally {
          window.setTimeout = originalSetTimeout;
        }
      });

      it('keeps the buttons grey if the other tab starts another vote while this one loads', async () => {
        window.serverApi.isloggedin = async () => {
          await aTimeout(100);
          return { ...YpTestHelpers.getUser(), Endorsements: [] } as YpUserData;
        };

        otherTabStorage.setItem('yp-sending-vote', 'true');
        await aTimeout(20);
        otherTabStorage.setItem('yp-sending-vote', 'false');
        await aTimeout(20);
        otherTabStorage.setItem('yp-sending-vote', 'true');
        await aTimeout(150);
        expect(button('actionDown').disabled).to.equal(true);
        expect(button('actionUp').disabled).to.equal(true);
      });
    });

    it('does not impose a quota when the limit is unset', async () => {
      element.post.Group.configuration.maxNumberOfGroupVotes = undefined;
      window.appUser.user!.Endorsements = [endorsement(2)];
      await element.generateEndorsement(1);
      expect(requests).to.deep.equal([{ value: 1, method: 'POST' }]);
    });

    it('allows one offline vote at a time', async () => {
      localStorage.setItem('yp-send-later-1', JSON.stringify({ url: '/api/posts/2/endorse' }));
      await element.generateEndorsement(1);
      localStorage.clear();
      expect(requests).to.deep.equal([]);
    });

    it('shows an offline vote and unlocks its button once sent', async () => {
      const url = '/api/posts/1/endorse';
      fetchMock.post(url, { endorsement: endorsement(1) }, { ...YpTestHelpers.fetchMockConfig, overwriteRoutes: true });
      element.allDisabled = true;
      window.appGlobals.offline._sendItems([{ key: '', content: { url, method: 'POST', body: '{}', params: {} } }]);
      await aTimeout(20);
      expect(element.isEndorsed).to.equal(true);
      expect(element.allDisabled).to.equal(false);
    });
  });

  it('passes the a11y audit', async () => {
    debugger;
    await expect(element).shadowDom.to.be.accessible();
  });

  it('tries anonymous login before prompting when casting a vote', async () => {
    const calls: string[] = [];
    const appUser = window.appUser as any;
    const serverApi = window.serverApi as any;
    const originalEnsureLoginChecked = appUser.ensureLoginChecked;
    const originalSilentAnonymousLogin = appUser.silentAnonymousLoginIfAllowed;
    const originalLoggedIn = appUser.loggedIn;
    const originalLoginForEndorse = appUser.loginForEndorse;
    const originalFingerprintData = appUser.getBrowserFingerprintData;
    const originalEndorsePost = serverApi.endorsePost;

    try {
      appUser.ensureLoginChecked = async () => {
        calls.push('ensureLoginChecked');
        return false;
      };
      appUser.silentAnonymousLoginIfAllowed = async (group: YpGroupData) => {
        calls.push('silentAnonymousLoginIfAllowed');
        expect(group).to.equal(element.post.Group);
        return true;
      };
      appUser.loggedIn = () => false;
      appUser.loginForEndorse = () => calls.push('loginForEndorse');
      appUser.getBrowserFingerprintData = async () => ({});
      serverApi.endorsePost = async () => {
        calls.push('endorsePost');
        return undefined;
      };

      await element.generateEndorsement(1);

      expect(calls).to.deep.equal([
        'ensureLoginChecked',
        'silentAnonymousLoginIfAllowed',
        'endorsePost',
      ]);
    } finally {
      appUser.ensureLoginChecked = originalEnsureLoginChecked;
      appUser.silentAnonymousLoginIfAllowed = originalSilentAnonymousLogin;
      appUser.loggedIn = originalLoggedIn;
      appUser.loginForEndorse = originalLoginForEndorse;
      appUser.getBrowserFingerprintData = originalFingerprintData;
      serverApi.endorsePost = originalEndorsePost;
    }
  });

   it('checks if you are logged in before prompting when casting a vote', async () => {
  	const calls: string[] = [];
    const appUser = window.appUser as any;
    const serverApi = window.serverApi as any;
    const originalEnsureLoginChecked = appUser.ensureLoginChecked;
    const originalSilentAnonymousLogin = appUser.silentAnonymousLoginIfAllowed;
    const originalLoggedIn = appUser.loggedIn;
    const originalLoginForEndorse = appUser.loginForEndorse;
    const originalFingerprintData = appUser.getBrowserFingerprintData;
    const originalEndorsePost = serverApi.endorsePost;
    try {
      appUser.ensureLoginChecked = async () => {
        calls.push('ensureLoginChecked');
        return true;
      };
      appUser.loginForEndorse = () => calls.push('loginForEndorse');
      appUser.getBrowserFingerprintData = async () => ({});
      serverApi.endorsePost = async () => {
        calls.push('endorsePost');
        return undefined;
      };

      await element.generateEndorsement(1);

      expect(calls).to.deep.equal([
        'ensureLoginChecked',
        'endorsePost',
      ]);
    } finally {
      appUser.ensureLoginChecked = originalEnsureLoginChecked;
      appUser.silentAnonymousLoginIfAllowed = originalSilentAnonymousLogin;
      appUser.loggedIn = originalLoggedIn;
      appUser.loginForEndorse = originalLoginForEndorse;
      appUser.getBrowserFingerprintData = originalFingerprintData;
      serverApi.endorsePost = originalEndorsePost;
    }
  });

  it('sends a vote made offline with its value once back online', async () => {
    const vote = { post_id: 1, value: 1 };
    const { offline } = window.appGlobals;
    offline.showToast = () => {};
    fetchMock.post('/api/posts/1/endorse', {}, YpTestHelpers.fetchMockConfig);

    try {
      setOnline(false);
      await window.serverApi.endorsePost(1, 'POST', vote).catch(() => {});
      await aTimeout(10);

      setOnline(true);
      offline._sendItems(offline._getItemsFromLocalStorage());
      await aTimeout(10);

      const [, request] = fetchMock.lastCall('/api/posts/1/endorse');
      expect(JSON.parse(request.body)).to.deep.equal(vote);
    } finally {
      setOnline(true);
      localStorage.clear();
    }
  });

  it('saves a vote removed offline, to send later', async () => {
    setOnline(false);
    try {
      await window.serverApi.endorsePost(1, 'DELETE', { value: 1 }).catch(() => {});
      await aTimeout(10);
      const [removedVote] = window.appGlobals.offline._getItemsFromLocalStorage();
      expect(removedVote.content.method).to.equal('DELETE');
    } finally {
      setOnline(true);
      localStorage.clear();
    }
  });

  it('saves only one vote per idea while offline', async () => {
    setOnline(false);
    try {
      await window.serverApi.endorsePost(1, 'POST', { value: 1 }).catch(() => {});
      await aTimeout(10);
      await window.serverApi.endorsePost(1, 'POST', { value: 1 }).catch(() => {});
      await aTimeout(10);
      expect(window.appGlobals.offline._getItemsFromLocalStorage().length).to.equal(1);
    } finally {
      setOnline(true);
      localStorage.clear();
    }
  });
});
