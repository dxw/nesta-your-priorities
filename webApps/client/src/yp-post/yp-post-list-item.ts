import { html, css, nothing } from "lit";
import { property, customElement } from "lit/decorators.js";

import { ifDefined } from "lit/directives/if-defined.js";

import "@material/web/labs/card/filled-card.js";
import "@material/web/labs/card/elevated-card.js";

import { YpBaseElement } from "../common/yp-base-element.js";
import { ShadowStyles } from "../common/ShadowStyles.js";
import { YpNavHelpers } from "../common/YpNavHelpers.js";

import "../yp-magic-text/yp-magic-text.js";
import "./yp-post-cover-media.js";
import "./yp-post-actions.js";

import "./yp-post-tags.js";

import "@material/web/iconbutton/outlined-icon-button.js";
import { YpPostCoverMedia } from "./yp-post-cover-media.js";

@customElement("yp-post-list-item")
export class YpPostListItem extends YpBaseElement {
  @property({ type: String })
  selectedMenuItem: string | undefined;

  @property({ type: Boolean })
  mini = false;

  @property({ type: Boolean })
  isAudioCover = false;

  @property({ type: Object })
  post!: YpPostData;

  //TODO: Make corners on posts card different
  static override get styles() {
    return [
      super.styles,
      css`
        .outerContainer {
          margin: 0;
          padding: 0;
        }

        .innerContainer {
          border-radius: 4px;
          padding: 16px;
        }

        .outerContainer {
          border-radius: 4px;
          padding: 16px;
          cursor: pointer;
        }

        @media (max-width: 600px) {
          .outerContainer {
            border-bottom: 1px solid var(--md-sys-color-outline-variant);
            border-radius: 0;
            padding-bottom: 28px;
          }

          .innerContainer {
            border-radius: 4px;
          }

          :host([is-last-item]) .outerContainer {
            border-bottom: 0;
          }
        }

        .outerContainer:hover {
          background-color: var(--md-sys-color-surface-container);
        }

        .post-name {
          cursor: pointer;
          font-size: 22px;
          font-weight: 700;
          text-align: left;
          margin: 0 0 8px;
          line-height: 33px;
          font-family: var(--md-ref-typeface-brand);
        }

        .share {
          margin-left: 16px;
          align-self: flex-end;
          /* Icon buttons don't fill whole container - bottom aligning to match actual position. */
          margin-bottom: 8px;
        }

        .post-name[largefont] {
          font-size: 19px;
        }

        .actionsBar {
          margin-left: -4px;
          margin-top: 4px;
        }

        .postCardCursor {
          cursor: pointer;
        }

        .postCard {
        }

        :host {
          display: block;
        }

        .postCard {
          height: 100%;
        }

        .postCard[hide-post-cover] {
          height: 190px;
        }

        a {
          color: var(--md-sys-color-on-surface);
        }

        .placeholder {
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: var(--md-sys-color-surface-container-high);
        }

        yp-post-cover-media,
        .placeholder {
          width: 360px;
          min-width: 360px;
          height: 203px;
          margin-right: 32px;
        }

        .post-name[mini] {
          padding: 16px;
        }

        .postNameContainer {
          margin: 0;
          padding: 0;
          font: inherit;
          font-size: inherit;
          font-weight: inherit;
          line-height: inherit;
          display: block;
          overflow-wrap: anywhere;
        }

        .description {
          font-size: 17px;
          font-weight: 400;
          line-height: 26px;
          cursor: pointer;
          width: 558px;
        }

        .description[widetext] {
          font-size: 16px;
          line-height: 1.3;
        }

        .description[largefont] {
          font-size: var(--yp-min-font-size);
        }

        .postActions {
          margin-left: 12px;
          width: auto;
        }

        .shareIcon {
          position: absolute;
          left: 8px;
          bottom: 2px;
          text-align: right;
          width: 48px;
          height: 48px;
        }

        .customRatings {
          position: absolute;
          bottom: 10px;
          right: 6px;
        }

        :host {
        }

        @media (max-width: 960px) {
          .customRatings {
            bottom: 12px;
          }

          :host {
            width: 100%;
          }

          .actionsBar {
            margin-left: 0;
            margin-top: 16px;
          }

          .description[has-custom-ratings] {
            padding-bottom: 28px;
          }

          .postCard {
            margin-left: 0;
            margin-right: 0;
            padding-left: 0;
            padding-right: 0;
            width: 100%;
            height: 100%;
          }

          .postCard[mini] {
            width: 210px;
            height: 100%;
          }

          .card {
            margin-left: 0;
            margin-right: 0;
            padding-left: 0;
            padding-right: 0;
            width: 100%;
            height: 100%;
          }

          .card[mini] {
            width: 210px;
            height: 100%;
          }

          yp-post-cover-media,
          .placeholder {
            width: 100%;
            min-width: 0;
            height: 230px;
            margin-right: 0;
            margin-bottom: 16px;
          }

          yp-post-cover-media[mini] {
            width: 210px;
            height: 118px;
            min-height: 118px;
          }
        }

        @media (min-width: 601px) and (max-width: 960px) {
          yp-post-cover-media,
          .placeholder {
            width: 240px;
            height: 135px;
            margin-right: 32px;
          }

          .postNameContainer {
            flex: 1;
          }
        }

        [hidden] {
          display: none !important;
        }

        a {
          text-decoration: none;
        }

        #mainArea {
          position: relative;
        }

        /* Stretches the title's link over the card, so its name stays short for screen readers */
        a::after {
          content: "";
          position: absolute;
          inset: 0;
        }

        /* Keeps the audio player above the stretched link */
        yp-post-cover-media[audioCover] {
          position: relative;
          z-index: 1;
        }

        a:focus-visible {
          outline: none;
        }

        #mainArea:has(a:focus-visible) {
          outline: 3px solid var(--md-sys-color-primary);
          outline-offset: 8px;
        }

        .share[mini] {
          display: none;
        }

        @media (max-width: 960px) {
          .description {
            width: 100%;
          }
        }
      `,
    ];
  }

  get structuredAnswerTruncateLength(): number {
    const textLimit = 272;
    const formattedAnswer = this.structuredAnswersFormatted;
    const totalLength = formattedAnswer.length;

    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const urls = formattedAnswer.match(urlRegex) || [];

    let urlAdjustment = 0;
    urls.forEach((url) => {
      urlAdjustment += url.length - 23;
    });

    if (urls.length > 0) {
      return textLimit + urlAdjustment;
    } else {
      return textLimit;
    }
  }

  renderDescription() {
    return html`
      ${!this.post.public_data?.structuredAnswersJson
        ? html`
            <yp-magic-text
              class="description layout horizontal"
              ?hasCustomRatings="${this.post.Group.configuration
                ?.customRatings}"
              ?hidden="${this.hideDescription}"
              textType="postContent"
              .contentLanguage="${this.post.language}"
              textOnly
              .content="${this.post.description}"
              .contentId="${this.post.id}"
              truncate="600"
            >
            </yp-magic-text>
          `
        : html`
            <yp-magic-text
              id="description"
              textType="postContent"
              .contentLanguage="${this.post.language}"
              ?hidden="${this.hideDescription}"
              .content="${this.structuredAnswersFormatted}"
              .contentId="${this.post.id}"
              class="description"
              .truncate="${this.structuredAnswerTruncateLength}"
            >
            </yp-magic-text>
          `}
    `;
  }

  renderTags() {
    return html` <yp-post-tags .post="${this.post}"></yp-post-tags> `;
  }

  //TODO: Write a server side script to make sure Group.configuration is always there
  override render() {
    return this.post
      ? html`
            <div
              ?mini="${this.mini}"
              .hide-post-cover="${this.post.Group.configuration?.hidePostCover}"
              .hide-description="${
                this.post.Group.configuration?.hidePostDescription
              }"
              ?hide-actions="${
                this.post.Group.configuration?.hidePostActionsInGrid
              }"
              audio-cover="${this.isAudioCover}"
              class="outerContainer"
            >
              <div class="layout vertical innerContainer">
                <div @click="${this.goToPostIfNotHeader}" id="mainArea">
                  <div class="layout horizontal ${!this.wide ? "wrap" : ""}">
                    ${this.hasPicture
                      ? html`<yp-post-cover-media
                          aria-hidden="${this.isAudioCover ? "false" : "true"}"
                          ?mini="${this.mini}"
                          top-radius
                          ?audioCover="${this.isAudioCover}"
                          .altTag="${this.post.name}"
                          .post="${this.post}"
                          ?hidden="${this.post.Group.configuration?.hidePostCover}"
                        ></yp-post-cover-media>`
                      : html`<div
                          class="placeholder"
                          ?hidden="${this.post.Group.configuration?.hidePostCover}"
                        >
                          <md-icon>image</md-icon>
                        </div>`}
                    <div class="postNameContainer">
                      <h2
                        class="post-name  layout horizontal"
                        ?mini="${this.mini}"
                        id="postName"
                        ?largeFont="${this.largeFont}"
                      >
                        <a href="${ifDefined(this._getPostLink(this.post))}">
                          <yp-magic-text
                            id="postNameMagicText"
                            textType="postName"
                            ?largeFont="${this.largeFont}"
                            .contentLanguage="${this.post.language}"
                            textOnly
                            .content="${this.post.name}"
                            .contentId="${this.post.id}"
                            truncate="60"
                          >
                          </yp-magic-text>
                        </a>
                      </h2>
                      ${
                        this.post.Group.configuration?.usePostTagsForPostCards
                          ? this.renderTags()
                          : this.renderDescription()
                      }
                    </div>
                  </div>
                </div>
              </div>
              <div
                class="layout horizontal end"
                ?hidden="${
                  this.post.Group.configuration?.hidePostActionsInGrid
                }"
                  @click="${this._onBottomClick}"
                >
                  ${this.renderActions()}
                  <div class="flex"></div>
                        ${this.renderDebate()}
                        ${this.renderShare()}
              </div>
            </div>
        </div>
        `
      : nothing;
  }

  renderShare() {
    return html`
      ${this.post.Group.configuration?.hideSharing
        ? nothing
        : html`
            <div class="share">
              <md-filled-tonal-icon-button
                .label="${this.t("post.shareInfo")}"
                aria-label="${this.t("post.shareInfo")}"
                @click="${this._shareTap}"
                ><md-icon>share</md-icon></md-filled-tonal-icon-button
              >
            </div>
          `}
    `;
  }

  renderDebate() {
    return html`
      <yp-post-actions
        class="postActions"
        .post="${this.post}"
        onlyShowDebate
        ?hidden="${this.mini}"
      >
      </yp-post-actions>
    `;
  }

  renderActions() {
    return html`<div class="layout horizontal start actionsBar">
      ${this.post.Group.configuration?.customRatings
        ? html`
            <yp-post-ratings-info
              class="customRatings"
              .post="${this.post}"
            ></yp-post-ratings-info>
          `
        : html`
            <yp-post-actions
              class="postActions"
              .post="${this.post}"
              forceHideDebate
              .forceShowDebate="${this.post.Group.configuration
                ?.forceShowDebateCountOnPost}"
              ?hidden="${this.mini}"
            >
            </yp-post-actions>
          `}
    </div>`;
  }

  _sharedContent(event: CustomEvent) {
    const shareData = event.detail;
    window.appGlobals.activity(
      "postShared",
      shareData.social,
      this.post ? this.post.id : -1
    );
  }

  get _fullPostUrl() {
    return encodeURIComponent(
      "https://" + window.location.host + "/post/" + this.post.id
    );
  }

  get structuredAnswersFormatted(): string {
    if (
      this.post &&
      this.post.public_data &&
      this.post.public_data.structuredAnswersJson &&
      this.post.Group.configuration &&
      this.post.Group.configuration.structuredQuestionsJson
    ) {
      const questionHash: Record<string, YpStructuredQuestionData> = {};
      let outText = "";
      this.post.Group.configuration.structuredQuestionsJson.forEach(
        (question) => {
          if (question.uniqueId) {
            questionHash[question.uniqueId] = question;
          }
        }
      );

      for (
        let i = 0;
		// Limit to the first structured answer on listing page, to give users a preview without overwhelming them
        i < 1;
        i++
      ) {
        const answer = this.post.public_data.structuredAnswersJson[i];
        if (answer && answer.value) {
          const question = questionHash[answer.uniqueId];
          if (question) {
			// Only include the answer value for the preview, not the question
            // outText += question.text + ": ";
            outText += answer.value + " ";
          }
          if (outText.length > 120) {
            break;
          }
        }
      }

      return outText;
    } else {
      return "";
    }
  }

  _onBottomClick(event: CustomEvent) {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
  }

  _getPostLink(post: YpPostData) {
    if (post) {
      if (
        post.Group.configuration &&
        post.Group.configuration.disablePostPageLink
      ) {
        return "#";
      } else if (
        post.Group.configuration &&
        post.Group.configuration.resourceLibraryLinkMode
      ) {
        return post.description.trim();
      } else {
        return "/post/" + post.id;
      }
    } else {
      console.warn("Trying to get empty post link");
      return "#";
    }
  }

  _shareTap(event: CustomEvent) {
    window.appGlobals.activity(
      "postShareCardOpen",
      event.detail.brand,
      this.post ? this.post.id : -1
    );

    window.appDialogs.getDialogAsync(
      "shareDialog",
      (dialog: YpShareDialogData) => {

        dialog.open(
          this._fullPostUrl,
          this.post.name,
          (this.$$("yp-post-cover-media") as YpPostCoverMedia | null)?.anyImagePath || "",
          this._sharedContent
        );
      }
    );
  }

  get hasPicture(): boolean {
    const mediaType = this.post.cover_media_type;
    return (
      (!!mediaType && mediaType !== "none") ||
      !!this.post.Category?.CategoryIconImages?.length ||
      (!this.post.Category &&
        !!this.post.Group.configuration?.uploadedDefaultPostImageId)
    );
  }

  get hideDescription(): boolean {
    return (this.mini ||
      (this.post &&
        this.post.Group.configuration &&
        this.post.Group.configuration.hidePostDescription)) as boolean;
  }

  goToPostIfNotHeader(event: CustomEvent) {
    event.preventDefault();

    if (
      this.post.Group.configuration &&
      this.post.Group.configuration.disablePostPageLink
    ) {
      console.log("goToPostDisabled");
    } else if (
      this.post.Group.configuration &&
      this.post.Group.configuration.resourceLibraryLinkMode
    ) {
      // Do nothing
    } else {
      YpNavHelpers.goToPost(this.post.id);
    }

    if (this.post && !this.mini) {
      window.appGlobals.cache.cachedPostItem = this.post;
    }
  }

  override updated(changedProperties: Map<string | number | symbol, unknown>) {
    super.updated(changedProperties);
    if (changedProperties.has("post") && this.post) {
      if (this.post.cover_media_type === "audio") {
        this.isAudioCover = true;
      } else {
        this.isAudioCover = false;
      }
    }
  }

  updateDescriptionIfEmpty(description: string) {
    if (!this.post.description || this.post.description == "") {
      this.post.description = description;
    }
  }

  _refresh() {
    //TODO: Fix ts type
    window.appDialogs.getDialogAsync(
      "postEdit",
      (dialog: { selected: number }) => {
        dialog.selected = 0;
        this.fire("refresh");
      }
    );
  }

  _openReport() {
    window.appGlobals.activity("open", "post.report");
    //TODO: Fix ts type
    window.appDialogs.getDialogAsync(
      "apiActionDialog",
      (dialog: {
        setup: (
          arg0: string,
          arg1: string,
          arg2: () => void,
          arg3: string,
          arg4: string
        ) => void;
        open: () => void;
      }) => {
        dialog.setup(
          "/api/posts/" + this.post.id + "/report",
          this.t("reportConfirmation"),
          this._onReport.bind(this),
          this.t("post.report"),
          "PUT"
        );
        dialog.open();
      }
    );
  }

  _onReport() {
    window.appGlobals.notifyUserViaToast(
      this.t("post.report") + ": " + this.post.name
    );
  }
}
