FROM node:24-bookworm-slim
WORKDIR /srv/qwest
RUN mkdir -p /data && chown node:node /data
COPY brand.cjs crest.svg admin.cjs admin.html version.json realm.cjs clockwork.cjs simulation.cjs invitations.cjs authority.js backup.cjs ./
COPY iso/ ./iso/
COPY outputs/IdleQwest3D.html ./outputs/
USER node
ENV REALM_DATA=/data REALM_CONTAINER=1 PORT=4174
CMD ["node","realm.cjs"]
