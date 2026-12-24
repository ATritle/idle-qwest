FROM node:24-bookworm-slim
WORKDIR /srv/quest
RUN mkdir -p /data && chown node:node /data
COPY admin.cjs admin.html version.json realm.cjs clockwork.cjs simulation.cjs invitations.cjs authority.js backup.cjs ./
COPY iso/ ./iso/
COPY outputs/IdleQuest3D.html ./outputs/
USER node
ENV REALM_DATA=/data REALM_CONTAINER=1 PORT=4174
CMD ["node","realm.cjs"]
