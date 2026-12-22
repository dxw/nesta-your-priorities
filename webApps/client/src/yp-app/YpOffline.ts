import { YpCodeBase } from '../common/YpCodeBaseclass.js'

export class YpOffline extends YpCodeBase {

  sendLaterStoragePrefix = "yp-send-later-";

  _onlineEvent() {
    this.showToast(this.t('youAreOnline'));
    this._checkContentToSend();
  }

  _offlineEvent() {
    this.showToast(this.t('youAreNowOffline'));
  }

  _urlWithQuery(url: string, params: any) {
    const query = Object.keys(params)
      .filter(k => params[k] !== undefined && typeof params[k] !== 'object')
      .map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k]))
      .join('&');
    url += (url.indexOf('?') === -1 ? '?' : '&') + query;
    return url;
  }

  _getItemsFromLocalStorage() {
    const items = [] as YpLocaleStorageItemToSendLater[];
    for (let i = 0; i < localStorage.length; i++)
    {
      const key = localStorage.key(i);
      if (key && key.indexOf(this.sendLaterStoragePrefix) > -1) {
        items.push({ key: key, content: JSON.parse(localStorage.getItem(key)!) });
      }
    }

    return items;
  }

  _sendItems(items: YpLocaleStorageItemToSendLater[]) {
    items.forEach((item) => {
      const content = item.content;
      fetch(content.url, {
        method: content.method,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body:
          typeof content.body === "string"
            ? content.body
            : JSON.stringify(content.body)
      }).then(async (response) => {
        this.showToast(this.t('storedDataSent'));
        // Keep it if the vote has changed since
        if (localStorage.getItem(item.key) === JSON.stringify(content)) {
          localStorage.removeItem(item.key);
        }

        // Handle offline votes: update the heart and vote totals, or the page still looks like the vote never happened
        const reply = await response.json().catch(() => null);
        if (reply?.endorsement) {
          const post = window.appGlobals.cache.getPostFromCache(reply.endorsement.post_id);
          if (post) {
            post.counter_endorsements_up += Number(reply.endorsement.value > 0) - Number(reply.oldEndorsementValue > 0);
            post.counter_endorsements_down += Number(reply.endorsement.value < 0) - Number(reply.oldEndorsementValue < 0);
          }
          window.appUser.updateEndorsementForPost(reply.endorsement.post_id, reply.endorsement);
        }
      }).catch((error) => {
        console.error(error);
        this.showToast(this.t('errorSendingContentWhenOnline'));
      })
    })
  }

  _checkContentToSend() {
    setTimeout( () => {
      const items = this._getItemsFromLocalStorage();
      if (items.length>0) {
        if (!navigator.onLine) {
          this.showToast(this.t('offlineContentSentWhenOnline'));
        } else if (!window.appUser.user) {
          this.showToast(this.t('notLoggedInContentSentWhenLoggedIn'));
        } else {
          this._sendItems(items);
        }
      } else {
        if (!navigator.onLine) {
          this.showToast(this.t('youAreOffline'));
        }
      }
    }, 4000);
  }

  checkContentToSendForLoggedInUser() {
    this._checkContentToSend();
  }

  sendWhenOnlineNext(contentToSendLater: YpContentToSendLater) {
    setTimeout(() => {
      const { url } = contentToSendLater;
      const key = this.sendLaterStoragePrefix+(url.endsWith("/endorse") ? url : new Date().getTime()); // Only save one vote per idea
      localStorage.setItem(key, JSON.stringify(contentToSendLater));
      this.showToast(this.t('offlineContentSentWhenOnline'));
    });
  }

  constructor() {
    super();
    window.addEventListener('online',  this._onlineEvent.bind(this));
    window.addEventListener('offline', this._offlineEvent.bind(this));
    this._checkContentToSend();
  }
}
